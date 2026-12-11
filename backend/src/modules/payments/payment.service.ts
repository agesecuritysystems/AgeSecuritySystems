import { prisma } from "../../common/config/db/prisma.js";
import AppError from "../../common/utils/api-error.js";
import { buildPaginationMeta } from "../../common/utils/pagination.js";
import {
  Prisma,
  type InvoiceStatus,
  type PaymentStatus,
} from "../../../generated/prisma/client";
import type {
  CreatePaymentInput,
  UpdatePaymentInput,
  UpdatePaymentStatusInput,
  AddPaymentAllocationsInput,
  PaymentAllocationItemInput,
  ListPaymentsQuery,
  ListMyPaymentsQuery,
  ListOutstandingQuery,
  PaymentActorContext,
} from "./payment.types.js";

const ZERO = new Prisma.Decimal(0);

const paymentSelect = {
  id: true,
  customerId: true,
  amount: true,
  method: true,
  status: true,
  paymentDate: true,
  reference: true,
  notes: true,
  recordedById: true,
  createdAt: true,
  updatedAt: true,
  customer: {
    select: {
      id: true,
      type: true,
      name: true,
      phone: true,
      email: true,
      gstin: true,
      userId: true,
    },
  },
  recordedBy: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
  allocations: {
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      invoiceId: true,
      amount: true,
      createdAt: true,
      invoice: {
        select: {
          id: true,
          invoiceNumber: true,
          status: true,
          totalAmount: true,
          dueDate: true,
        },
      },
    },
  },
} satisfies Prisma.PaymentSelect;

const VALID_PAYMENT_TRANSITIONS: Record<PaymentStatus, PaymentStatus[]> = {
  PENDING: ["COMPLETED", "FAILED"],
  COMPLETED: ["REFUNDED"],
  FAILED: ["PENDING", "COMPLETED"],
  REFUNDED: [],
};

const syncInvoicePaymentStatusInTx = async (
  tx: Prisma.TransactionClient,
  invoiceId: string,
) => {
  const invoice = await tx.salesInvoice.findUnique({
    where: { id: invoiceId },
    select: {
      id: true,
      status: true,
      totalAmount: true,
      allocations: {
        where: {
          payment: { status: "COMPLETED" },
        },
        select: { amount: true },
      },
    },
  });

  if (!invoice || invoice.status === "DRAFT" || invoice.status === "VOID") {
    return;
  }

  let allocatedTotal = ZERO;
  for (const alloc of invoice.allocations) {
    allocatedTotal = allocatedTotal.plus(alloc.amount);
  }
  allocatedTotal = allocatedTotal.toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);

  let nextStatus: InvoiceStatus = "ISSUED";
  if (allocatedTotal.gte(invoice.totalAmount)) {
    nextStatus = "PAID";
  } else if (allocatedTotal.gt(ZERO)) {
    nextStatus = "PARTIALLY_PAID";
  }

  if (nextStatus !== invoice.status) {
    await tx.salesInvoice.update({
      where: { id: invoiceId },
      data: { status: nextStatus },
    });
  }
};

const allocatePaymentToInvoicesInTx = async (
  tx: Prisma.TransactionClient,
  paymentId: string,
  allocations: PaymentAllocationItemInput[],
) => {
  if (allocations.length === 0) {
    return;
  }

  const payment = await tx.payment.findUnique({
    where: { id: paymentId },
    select: {
      id: true,
      customerId: true,
      amount: true,
      status: true,
      allocations: {
        select: {
          invoiceId: true,
          amount: true,
        },
      },
    },
  });

  if (!payment) {
    throw new AppError(404, "Payment not found");
  }

  if (payment.status !== "COMPLETED") {
    throw new AppError(
      409,
      "Only COMPLETED payments can be allocated to invoices",
    );
  }

  let alreadyAllocated = ZERO;
  const existingInvoiceIds = new Set<string>();
  for (const existing of payment.allocations) {
    alreadyAllocated = alreadyAllocated.plus(existing.amount);
    existingInvoiceIds.add(existing.invoiceId);
  }

  let newAllocationSum = ZERO;
  for (const item of allocations) {
    if (existingInvoiceIds.has(item.invoiceId)) {
      throw new AppError(
        409,
        `Payment is already allocated to invoice ${item.invoiceId}`,
      );
    }
    newAllocationSum = newAllocationSum.plus(item.amount);
  }

  const unallocatedBalance = payment.amount.minus(alreadyAllocated);
  if (newAllocationSum.gt(unallocatedBalance)) {
    throw new AppError(
      400,
      `Allocation total (${newAllocationSum.toFixed(2)}) exceeds available unallocated payment amount (${unallocatedBalance.toFixed(2)})`,
    );
  }

  const invoiceIds = allocations.map((a) => a.invoiceId);
  const invoices = await tx.salesInvoice.findMany({
    where: { id: { in: invoiceIds } },
    select: {
      id: true,
      invoiceNumber: true,
      customerId: true,
      status: true,
      totalAmount: true,
      allocations: {
        where: {
          payment: { status: "COMPLETED" },
        },
        select: { amount: true },
      },
    },
  });

  const invoiceMap = new Map(invoices.map((inv) => [inv.id, inv]));

  for (const item of allocations) {
    const invoice = invoiceMap.get(item.invoiceId);
    if (!invoice) {
      throw new AppError(404, `Invoice not found: ${item.invoiceId}`);
    }

    if (invoice.customerId !== payment.customerId) {
      throw new AppError(
        400,
        `Invoice ${invoice.invoiceNumber} does not belong to this payment's customer`,
      );
    }

    if (invoice.status !== "ISSUED" && invoice.status !== "PARTIALLY_PAID") {
      throw new AppError(
        409,
        `Invoice ${invoice.invoiceNumber} has status ${invoice.status} and cannot receive payment allocations`,
      );
    }

    let paidSoFar = ZERO;
    for (const existingAlloc of invoice.allocations) {
      paidSoFar = paidSoFar.plus(existingAlloc.amount);
    }

    const remainingDue = invoice.totalAmount.minus(paidSoFar);
    const allocAmount = new Prisma.Decimal(item.amount).toDecimalPlaces(
      2,
      Prisma.Decimal.ROUND_HALF_UP,
    );

    if (allocAmount.gt(remainingDue)) {
      throw new AppError(
        409,
        `Allocation amount (${allocAmount.toFixed(2)}) exceeds remaining balance due (${remainingDue.toFixed(2)}) on invoice ${invoice.invoiceNumber}`,
      );
    }

    await tx.paymentAllocation.create({
      data: {
        paymentId,
        invoiceId: invoice.id,
        amount: allocAmount,
      },
    });

    await syncInvoicePaymentStatusInTx(tx, invoice.id);
  }
};

// ==========================================
// SELF-SERVICE (/me)
// ==========================================

export const listMyPayments = async (
  userId: string,
  query: ListMyPaymentsQuery,
) => {
  const customer = await prisma.customer.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!customer) {
    throw new AppError(404, "Customer profile not found for this account");
  }

  const { page, limit, method, status, sortOrder } = query;
  const skip = (page - 1) * limit;

  const where: Prisma.PaymentWhereInput = {
    customerId: customer.id,
    ...(method !== undefined && { method }),
    ...(status !== undefined && { status }),
  };

  const [items, total] = await Promise.all([
    prisma.payment.findMany({
      where,
      skip,
      take: limit,
      orderBy: { paymentDate: sortOrder },
      select: paymentSelect,
    }),
    prisma.payment.count({ where }),
  ]);

  return {
    items,
    pagination: buildPaginationMeta(page, limit, total),
  };
};

export const getMyOutstandingSummary = async (userId: string) => {
  const customer = await prisma.customer.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!customer) {
    throw new AppError(404, "Customer profile not found for this account");
  }

  return getCustomerOutstandingSummary(customer.id, {
    userId,
    isAdmin: false,
    isStaffOrAdmin: false,
  });
};

// ==========================================
// OUTSTANDING CALCULATIONS
// ==========================================

export const getCustomerOutstandingSummary = async (
  customerId: string,
  actor: PaymentActorContext,
) => {
  const customer = await prisma.customer.findUnique({
    where: { id: customerId },
    select: {
      id: true,
      type: true,
      name: true,
      phone: true,
      email: true,
      gstin: true,
      userId: true,
      dealer: {
        select: {
          id: true,
          status: true,
          creditLimit: true,
        },
      },
    },
  });

  if (!customer) {
    throw new AppError(404, "Customer not found");
  }

  if (!actor.isStaffOrAdmin && customer.userId !== actor.userId) {
    throw new AppError(
      403,
      "You do not have permission to view this customer's outstanding balance",
    );
  }

  const [invoices, paymentAggregate, allocationAggregate] = await Promise.all([
    prisma.salesInvoice.findMany({
      where: {
        customerId,
        status: { in: ["ISSUED", "PARTIALLY_PAID", "PAID"] },
      },
      orderBy: [{ dueDate: "asc" }, { issueDate: "asc" }],
      select: {
        id: true,
        invoiceNumber: true,
        status: true,
        issueDate: true,
        dueDate: true,
        totalAmount: true,
        allocations: {
          where: { payment: { status: "COMPLETED" } },
          select: { amount: true },
        },
      },
    }),
    prisma.payment.aggregate({
      where: {
        customerId,
        status: "COMPLETED",
      },
      _sum: { amount: true },
      _count: { id: true },
    }),
    prisma.paymentAllocation.aggregate({
      where: {
        payment: {
          customerId,
          status: "COMPLETED",
        },
      },
      _sum: { amount: true },
    }),
  ]);

  const now = new Date();
  let totalInvoiced = ZERO;
  let totalInvoiceBalanceDue = ZERO;
  let overdueAmount = ZERO;

  const openInvoices = [];

  for (const inv of invoices) {
    totalInvoiced = totalInvoiced.plus(inv.totalAmount);

    let paidOnInvoice = ZERO;
    for (const alloc of inv.allocations) {
      paidOnInvoice = paidOnInvoice.plus(alloc.amount);
    }

    const balanceDue = inv.totalAmount
      .minus(paidOnInvoice)
      .toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);

    if (balanceDue.gt(ZERO)) {
      totalInvoiceBalanceDue = totalInvoiceBalanceDue.plus(balanceDue);
      const isOverdue = inv.dueDate !== null && inv.dueDate.getTime() < now.getTime();
      if (isOverdue) {
        overdueAmount = overdueAmount.plus(balanceDue);
      }

      openInvoices.push({
        id: inv.id,
        invoiceNumber: inv.invoiceNumber,
        status: inv.status,
        issueDate: inv.issueDate,
        dueDate: inv.dueDate,
        totalAmount: inv.totalAmount.toFixed(2),
        paidAmount: paidOnInvoice.toFixed(2),
        balanceDue: balanceDue.toFixed(2),
        isOverdue,
      });
    }
  }

  const totalCompletedPayments = (
    paymentAggregate._sum.amount ?? ZERO
  ).toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);
  const totalAllocatedPayments = (
    allocationAggregate._sum.amount ?? ZERO
  ).toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);
  const unallocatedCredit = totalCompletedPayments
    .minus(totalAllocatedPayments)
    .toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);
  const netOutstandingBalance = totalInvoiced
    .minus(totalCompletedPayments)
    .toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);

  return {
    customer: {
      id: customer.id,
      type: customer.type,
      name: customer.name,
      phone: customer.phone,
      email: customer.email,
      gstin: customer.gstin,
      dealer: customer.dealer,
    },
    summary: {
      totalInvoiced: totalInvoiced.toFixed(2),
      totalCompletedPayments: totalCompletedPayments.toFixed(2),
      totalAllocatedPayments: totalAllocatedPayments.toFixed(2),
      unallocatedCredit: unallocatedCredit.toFixed(2),
      totalInvoiceBalanceDue: totalInvoiceBalanceDue.toFixed(2),
      netOutstandingBalance: netOutstandingBalance.toFixed(2),
      overdueAmount: overdueAmount.toFixed(2),
      completedPaymentCount: paymentAggregate._count.id,
      openInvoiceCount: openInvoices.length,
    },
    openInvoices,
  };
};

export const listOutstandingCustomers = async (query: ListOutstandingQuery) => {
  const { page, limit, search, onlyWithBalance } = query;

  const customerWhere: Prisma.CustomerWhereInput = search
    ? {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { phone: { contains: search, mode: "insensitive" } },
          { email: { contains: search, mode: "insensitive" } },
          { gstin: { contains: search, mode: "insensitive" } },
        ],
      }
    : {};

  const [customers, invoiceGroups, paymentGroups] = await Promise.all([
    prisma.customer.findMany({
      where: customerWhere,
      select: {
        id: true,
        type: true,
        name: true,
        phone: true,
        email: true,
        gstin: true,
        dealer: {
          select: {
            id: true,
            status: true,
            creditLimit: true,
          },
        },
      },
    }),
    prisma.salesInvoice.groupBy({
      by: ["customerId"],
      where: {
        status: { in: ["ISSUED", "PARTIALLY_PAID", "PAID"] },
      },
      _sum: { totalAmount: true },
      _count: { id: true },
    }),
    prisma.payment.groupBy({
      by: ["customerId"],
      where: {
        status: "COMPLETED",
      },
      _sum: { amount: true },
      _count: { id: true },
    }),
  ]);

  const invoiceMap = new Map(
    invoiceGroups.map((g) => [
      g.customerId,
      {
        totalInvoiced: g._sum.totalAmount ?? ZERO,
        invoiceCount: g._count.id,
      },
    ]),
  );

  const paymentMap = new Map(
    paymentGroups.map((g) => [
      g.customerId,
      {
        totalPaid: g._sum.amount ?? ZERO,
        paymentCount: g._count.id,
      },
    ]),
  );

  const computed = customers
    .map((cust) => {
      const inv = invoiceMap.get(cust.id);
      const pay = paymentMap.get(cust.id);
      const totalInvoiced = (inv?.totalInvoiced ?? ZERO).toDecimalPlaces(
        2,
        Prisma.Decimal.ROUND_HALF_UP,
      );
      const totalPaid = (pay?.totalPaid ?? ZERO).toDecimalPlaces(
        2,
        Prisma.Decimal.ROUND_HALF_UP,
      );
      const outstanding = totalInvoiced
        .minus(totalPaid)
        .toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);

      return {
        customer: cust,
        totalInvoiced: totalInvoiced.toFixed(2),
        totalPaid: totalPaid.toFixed(2),
        outstandingBalance: outstanding.toFixed(2),
        outstandingNumeric: outstanding,
        invoiceCount: inv?.invoiceCount ?? 0,
        paymentCount: pay?.paymentCount ?? 0,
      };
    })
    .filter((entry) =>
      onlyWithBalance === "true" ? entry.outstandingNumeric.gt(ZERO) : true,
    )
    .sort((a, b) => b.outstandingNumeric.comparedTo(a.outstandingNumeric));

  const total = computed.length;
  const start = (page - 1) * limit;
  const items = computed
    .slice(start, start + limit)
    .map(({ outstandingNumeric: _omit, ...rest }) => rest);

  return {
    items,
    pagination: buildPaginationMeta(page, limit, total),
  };
};

// ==========================================
// PAYMENTS CRUD & ALLOCATIONS
// ==========================================

export const listPayments = async (query: ListPaymentsQuery) => {
  const {
    page,
    limit,
    customerId,
    method,
    status,
    search,
    fromDate,
    toDate,
    sortBy,
    sortOrder,
  } = query;

  const skip = (page - 1) * limit;

  const where: Prisma.PaymentWhereInput = {
    ...(customerId !== undefined && { customerId }),
    ...(method !== undefined && { method }),
    ...(status !== undefined && { status }),
    ...((fromDate !== undefined || toDate !== undefined) && {
      paymentDate: {
        ...(fromDate !== undefined && { gte: fromDate }),
        ...(toDate !== undefined && { lte: toDate }),
      },
    }),
    ...(search !== undefined &&
      search.length > 0 && {
        OR: [
          { reference: { contains: search, mode: "insensitive" } },
          { notes: { contains: search, mode: "insensitive" } },
          { customer: { name: { contains: search, mode: "insensitive" } } },
          { customer: { phone: { contains: search, mode: "insensitive" } } },
          { customer: { gstin: { contains: search, mode: "insensitive" } } },
        ],
      }),
  };

  const [items, total] = await Promise.all([
    prisma.payment.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      select: paymentSelect,
    }),
    prisma.payment.count({ where }),
  ]);

  return {
    items,
    pagination: buildPaginationMeta(page, limit, total),
  };
};

export const getPaymentById = async (
  paymentId: string,
  actor: PaymentActorContext,
) => {
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    select: paymentSelect,
  });

  if (!payment) {
    throw new AppError(404, "Payment not found");
  }

  if (!actor.isStaffOrAdmin && payment.customer.userId !== actor.userId) {
    throw new AppError(403, "You do not have permission to access this payment");
  }

  return payment;
};

export const createPayment = async (
  data: CreatePaymentInput,
  recordedById: string,
) => {
  return prisma.$transaction(async (tx) => {
    const customer = await tx.customer.findUnique({
      where: { id: data.customerId },
      select: { id: true },
    });

    if (!customer) {
      throw new AppError(404, "Customer not found");
    }

    const payment = await tx.payment.create({
      data: {
        customerId: data.customerId,
        amount: data.amount,
        method: data.method,
        status: data.status,
        recordedById,
        ...(data.paymentDate !== undefined && { paymentDate: data.paymentDate }),
        ...(data.reference !== undefined && { reference: data.reference }),
        ...(data.notes !== undefined && { notes: data.notes }),
      },
      select: { id: true },
    });

    if (data.allocations && data.allocations.length > 0) {
      await allocatePaymentToInvoicesInTx(tx, payment.id, data.allocations);
    }

    return tx.payment.findUniqueOrThrow({
      where: { id: payment.id },
      select: paymentSelect,
    });
  });
};

export const updatePayment = async (
  paymentId: string,
  data: UpdatePaymentInput,
) => {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.payment.findUnique({
      where: { id: paymentId },
      select: {
        id: true,
        status: true,
        _count: { select: { allocations: true } },
      },
    });

    if (!existing) {
      throw new AppError(404, "Payment not found");
    }

    if (existing.status === "REFUNDED") {
      throw new AppError(409, "Refunded payments cannot be modified");
    }

    if (
      existing.status === "COMPLETED" &&
      (data.amount !== undefined ||
        data.method !== undefined ||
        data.paymentDate !== undefined)
    ) {
      throw new AppError(
        409,
        "Cannot modify amount, method, or paymentDate of a COMPLETED payment",
      );
    }

    return tx.payment.update({
      where: { id: paymentId },
      data: {
        ...(data.amount !== undefined && { amount: data.amount }),
        ...(data.method !== undefined && { method: data.method }),
        ...(data.paymentDate !== undefined && { paymentDate: data.paymentDate }),
        ...(data.reference !== undefined && { reference: data.reference }),
        ...(data.notes !== undefined && { notes: data.notes }),
      },
      select: paymentSelect,
    });
  });
};

export const updatePaymentStatus = async (
  paymentId: string,
  data: UpdatePaymentStatusInput,
  actor: PaymentActorContext,
) => {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.payment.findUnique({
      where: { id: paymentId },
      select: {
        id: true,
        status: true,
        _count: { select: { allocations: true } },
      },
    });

    if (!existing) {
      throw new AppError(404, "Payment not found");
    }

    if (existing.status === data.status) {
      return tx.payment.findUniqueOrThrow({
        where: { id: paymentId },
        select: paymentSelect,
      });
    }

    const allowedNext = VALID_PAYMENT_TRANSITIONS[existing.status];
    if (!allowedNext.includes(data.status)) {
      throw new AppError(
        409,
        `Invalid payment status transition from ${existing.status} to ${data.status}`,
      );
    }

    if (data.status === "REFUNDED" && !actor.isAdmin) {
      throw new AppError(403, "Only an admin can mark a payment as REFUNDED");
    }

    if (data.status === "REFUNDED" && existing._count.allocations > 0) {
      throw new AppError(
        409,
        "Remove invoice allocations before marking this payment as REFUNDED",
      );
    }

    return tx.payment.update({
      where: { id: paymentId },
      data: { status: data.status },
      select: paymentSelect,
    });
  });
};

export const addPaymentAllocations = async (
  paymentId: string,
  data: AddPaymentAllocationsInput,
) => {
  return prisma.$transaction(async (tx) => {
    await allocatePaymentToInvoicesInTx(tx, paymentId, data.allocations);

    return tx.payment.findUniqueOrThrow({
      where: { id: paymentId },
      select: paymentSelect,
    });
  });
};

export const removePaymentAllocation = async (
  paymentId: string,
  allocationId: string,
) => {
  return prisma.$transaction(async (tx) => {
    const allocation = await tx.paymentAllocation.findFirst({
      where: { id: allocationId, paymentId },
      select: {
        id: true,
        invoiceId: true,
      },
    });

    if (!allocation) {
      throw new AppError(404, "Payment allocation not found");
    }

    await tx.paymentAllocation.delete({
      where: { id: allocationId },
    });

    await syncInvoicePaymentStatusInTx(tx, allocation.invoiceId);

    return tx.payment.findUniqueOrThrow({
      where: { id: paymentId },
      select: paymentSelect,
    });
  });
};

export const deletePayment = async (paymentId: string) => {
  const existing = await prisma.payment.findUnique({
    where: { id: paymentId },
    select: {
      id: true,
      status: true,
      _count: { select: { allocations: true } },
    },
  });

  if (!existing) {
    throw new AppError(404, "Payment not found");
  }

  if (existing.status === "COMPLETED" || existing.status === "REFUNDED") {
    throw new AppError(
      409,
      `Cannot delete a ${existing.status} payment`,
    );
  }

  if (existing._count.allocations > 0) {
    throw new AppError(
      409,
      "Cannot delete a payment that has invoice allocations",
    );
  }

  await prisma.payment.delete({
    where: { id: paymentId },
  });
};
