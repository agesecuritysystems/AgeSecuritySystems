import { prisma } from "../../common/config/db/prisma.js";
import AppError from "../../common/utils/api-error.js";
import { buildPaginationMeta } from "../../common/utils/pagination.js";
import { calculateDocumentTotals } from "../../common/utils/pricing.js";
import { formatNextSequenceNumber } from "../../common/utils/document-number.js";
import { Prisma, type InvoiceStatus } from "../../../generated/prisma/client";
import type {
  GenerateInvoiceFromOrderInput,
  CreateInvoiceInput,
  UpdateInvoiceInput,
  UpdateInvoiceStatusInput,
  ListInvoicesQuery,
  ListMyInvoicesQuery,
  InvoiceActorContext,
} from "./invoice.types.js";

const invoiceItemSelect = {
  id: true,
  invoiceId: true,
  productId: true,
  productName: true,
  sku: true,
  quantity: true,
  unitPrice: true,
  gstRate: true,
  lineTotal: true,
} satisfies Prisma.InvoiceItemSelect;

const invoiceSelect = {
  id: true,
  invoiceNumber: true,
  customerId: true,
  orderId: true,
  status: true,
  issueDate: true,
  dueDate: true,
  subtotal: true,
  discountAmount: true,
  taxAmount: true,
  totalAmount: true,
  notes: true,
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
  order: {
    select: {
      id: true,
      orderNumber: true,
      status: true,
      orderDate: true,
    },
  },
  items: {
    orderBy: { id: "asc" },
    select: invoiceItemSelect,
  },
  allocations: {
    select: {
      id: true,
      paymentId: true,
      amount: true,
      createdAt: true,
    },
  },
} satisfies Prisma.SalesInvoiceSelect;

const VALID_INVOICE_TRANSITIONS: Record<InvoiceStatus, InvoiceStatus[]> = {
  DRAFT: ["ISSUED", "VOID"],
  ISSUED: ["PARTIALLY_PAID", "PAID", "VOID"],
  PARTIALLY_PAID: ["PAID", "VOID"],
  PAID: [],
  VOID: [],
};

const isInvoiceNumberUniqueConflict = (err: unknown): boolean => {
  if (!(err instanceof Prisma.PrismaClientKnownRequestError) || err.code !== "P2002") {
    return false;
  }
  const target = Array.isArray(err.meta?.target) ? err.meta.target : [];
  return target.includes("invoiceNumber");
};

const generateNextInvoiceNumber = async (
  tx: Prisma.TransactionClient,
): Promise<string> => {
  const yearPrefix = `INV-${new Date().getFullYear()}-`;
  const latest = await tx.salesInvoice.findFirst({
    where: {
      invoiceNumber: { startsWith: yearPrefix },
    },
    orderBy: { invoiceNumber: "desc" },
    select: { invoiceNumber: true },
  });

  return formatNextSequenceNumber("INV", latest?.invoiceNumber);
};

const validateDateOrder = (
  issueDate: Date | null | undefined,
  dueDate: Date | null | undefined,
) => {
  if (issueDate && dueDate && dueDate.getTime() < issueDate.getTime()) {
    throw new AppError(400, "Due date cannot be earlier than issue date");
  }
};

const ensureUniqueInvoiceNumber = async (
  tx: Prisma.TransactionClient,
  invoiceNumber: string,
  excludeId?: string,
) => {
  const existing = await tx.salesInvoice.findFirst({
    where: {
      invoiceNumber,
      ...(excludeId !== undefined && { id: { not: excludeId } }),
    },
    select: { id: true },
  });

  if (existing) {
    throw new AppError(409, "An invoice with this invoiceNumber already exists");
  }
};

export const generateInvoiceFromOrder = async (
  orderId: string,
  data: GenerateInvoiceFromOrderInput,
) => {
  const effectiveIssueDate =
    data.issueDate ?? (data.status === "ISSUED" ? new Date() : undefined);
  validateDateOrder(effectiveIssueDate, data.dueDate);

  const maxAttempts = data.invoiceNumber ? 1 : 5;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      return await prisma.$transaction(async (tx) => {
        const order = await tx.salesOrder.findUnique({
          where: { id: orderId },
          select: {
            id: true,
            orderNumber: true,
            customerId: true,
            status: true,
            subtotal: true,
            discountAmount: true,
            taxAmount: true,
            totalAmount: true,
            items: {
              orderBy: { id: "asc" },
              select: {
                productId: true,
                productName: true,
                sku: true,
                quantity: true,
                unitPrice: true,
                gstRate: true,
                lineTotal: true,
              },
            },
            invoices: {
              where: { status: { not: "VOID" } },
              select: { id: true, invoiceNumber: true },
            },
          },
        });

        if (!order) {
          throw new AppError(404, "Sales order not found");
        }

        if (order.status === "CANCELLED" || order.status === "DRAFT") {
          throw new AppError(
            409,
            `Cannot generate an invoice for an order with status ${order.status}`,
          );
        }

        if (order.items.length === 0) {
          throw new AppError(400, "Cannot generate an invoice for an empty order");
        }

        if (order.invoices.length > 0) {
          throw new AppError(
            409,
            `An active invoice (${order.invoices[0]?.invoiceNumber ?? ""}) already exists for this order`,
          );
        }

        if (data.invoiceNumber) {
          await ensureUniqueInvoiceNumber(tx, data.invoiceNumber);
        }

        const invoiceNumber =
          data.invoiceNumber ?? (await generateNextInvoiceNumber(tx));

        return tx.salesInvoice.create({
          data: {
            invoiceNumber,
            customerId: order.customerId,
            orderId: order.id,
            status: data.status,
            ...(effectiveIssueDate !== undefined && {
              issueDate: effectiveIssueDate,
            }),
            ...(data.dueDate !== undefined && { dueDate: data.dueDate }),
            subtotal: order.subtotal,
            discountAmount: order.discountAmount,
            taxAmount: order.taxAmount,
            totalAmount: order.totalAmount,
            ...(data.notes !== undefined && { notes: data.notes }),
            items: {
              create: order.items.map((item) => ({
                productId: item.productId,
                productName: item.productName,
                sku: item.sku,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                gstRate: item.gstRate,
                lineTotal: item.lineTotal,
              })),
            },
          },
          select: invoiceSelect,
        });
      });
    } catch (err) {
      if (
        !data.invoiceNumber &&
        isInvoiceNumberUniqueConflict(err) &&
        attempt < maxAttempts - 1
      ) {
        continue;
      }
      throw err;
    }
  }

  throw new AppError(
    409,
    "Unable to generate a unique invoice number, please retry",
  );
};

export const createInvoice = async (data: CreateInvoiceInput) => {
  if (data.orderId !== undefined) {
    return generateInvoiceFromOrder(data.orderId, {
      status: data.status,
      ...(data.invoiceNumber !== undefined && {
        invoiceNumber: data.invoiceNumber,
      }),
      ...(data.issueDate !== undefined && { issueDate: data.issueDate }),
      ...(data.dueDate !== undefined && { dueDate: data.dueDate }),
      ...(data.notes !== undefined && { notes: data.notes }),
    });
  }

  if (!data.customerId || !data.items || data.items.length === 0) {
    throw new AppError(
      400,
      "Provide either orderId, or customerId with at least one item",
    );
  }

  const effectiveIssueDate =
    data.issueDate ?? (data.status === "ISSUED" ? new Date() : undefined);
  validateDateOrder(effectiveIssueDate, data.dueDate);

  const customerId = data.customerId;
  const rawItems = data.items;
  const maxAttempts = data.invoiceNumber ? 1 : 5;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      return await prisma.$transaction(async (tx) => {
        const customer = await tx.customer.findUnique({
          where: { id: customerId },
          select: { id: true },
        });

        if (!customer) {
          throw new AppError(404, "Customer not found");
        }

        if (data.invoiceNumber) {
          await ensureUniqueInvoiceNumber(tx, data.invoiceNumber);
        }

        const productIds = [...new Set(rawItems.map((i) => i.productId))];
        const products = await tx.product.findMany({
          where: { id: { in: productIds } },
          select: {
            id: true,
            sku: true,
            name: true,
            status: true,
            sellingPrice: true,
            gstRate: true,
          },
        });
        const productMap = new Map(products.map((p) => [p.id, p]));

        const normalizedItems = rawItems.map((item) => {
          const product = productMap.get(item.productId);
          if (!product) {
            throw new AppError(404, `Product not found: ${item.productId}`);
          }
          if (product.status !== "ACTIVE") {
            throw new AppError(
              400,
              `Product ${product.name} (${product.sku}) is not active`,
            );
          }

          return {
            productId: product.id,
            productName: product.name,
            sku: product.sku,
            quantity: item.quantity,
            unitPrice:
              item.unitPrice !== undefined
                ? new Prisma.Decimal(item.unitPrice)
                : product.sellingPrice,
            gstRate:
              item.gstRate !== undefined
                ? new Prisma.Decimal(item.gstRate)
                : product.gstRate,
          };
        });

        const totals = calculateDocumentTotals(
          normalizedItems,
          data.discountAmount,
        );

        const invoiceNumber =
          data.invoiceNumber ?? (await generateNextInvoiceNumber(tx));

        return tx.salesInvoice.create({
          data: {
            invoiceNumber,
            customerId,
            status: data.status,
            ...(effectiveIssueDate !== undefined && {
              issueDate: effectiveIssueDate,
            }),
            ...(data.dueDate !== undefined && { dueDate: data.dueDate }),
            subtotal: totals.subtotal,
            discountAmount: totals.discountAmount,
            taxAmount: totals.taxAmount,
            totalAmount: totals.totalAmount,
            ...(data.notes !== undefined && { notes: data.notes }),
            items: {
              create: normalizedItems.map((item, idx) => ({
                productId: item.productId,
                productName: item.productName,
                sku: item.sku,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                gstRate: item.gstRate,
                lineTotal: totals.lineTotals[idx] ?? new Prisma.Decimal(0),
              })),
            },
          },
          select: invoiceSelect,
        });
      });
    } catch (err) {
      if (
        !data.invoiceNumber &&
        isInvoiceNumberUniqueConflict(err) &&
        attempt < maxAttempts - 1
      ) {
        continue;
      }
      throw err;
    }
  }

  throw new AppError(
    409,
    "Unable to generate a unique invoice number, please retry",
  );
};

// ==========================================
// QUERIES
// ==========================================

export const listMyInvoices = async (
  userId: string,
  query: ListMyInvoicesQuery,
) => {
  const customer = await prisma.customer.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!customer) {
    throw new AppError(404, "Customer profile not found for this account");
  }

  const { page, limit, status, overdue, sortOrder } = query;
  const skip = (page - 1) * limit;
  const now = new Date();

  const where: Prisma.SalesInvoiceWhereInput = {
    customerId: customer.id,
    status: status ?? { not: "DRAFT" },
    ...(overdue === "true" && {
      status: { in: ["ISSUED", "PARTIALLY_PAID"] },
      dueDate: { lt: now },
    }),
    ...(overdue === "false" && {
      OR: [
        { dueDate: null },
        { dueDate: { gte: now } },
        { status: { in: ["PAID", "VOID"] } },
      ],
    }),
  };

  const [items, total] = await Promise.all([
    prisma.salesInvoice.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: sortOrder },
      select: invoiceSelect,
    }),
    prisma.salesInvoice.count({ where }),
  ]);

  return {
    items,
    pagination: buildPaginationMeta(page, limit, total),
  };
};

export const listInvoices = async (query: ListInvoicesQuery) => {
  const {
    page,
    limit,
    status,
    customerId,
    orderId,
    overdue,
    search,
    fromDate,
    toDate,
    sortBy,
    sortOrder,
  } = query;

  const skip = (page - 1) * limit;
  const now = new Date();

  const where: Prisma.SalesInvoiceWhereInput = {
    ...(status !== undefined && { status }),
    ...(customerId !== undefined && { customerId }),
    ...(orderId !== undefined && { orderId }),
    ...(overdue === "true" && {
      ...(status === undefined && {
        status: { in: ["ISSUED", "PARTIALLY_PAID"] },
      }),
      dueDate: { lt: now },
    }),
    ...((fromDate !== undefined || toDate !== undefined) && {
      issueDate: {
        ...(fromDate !== undefined && { gte: fromDate }),
        ...(toDate !== undefined && { lte: toDate }),
      },
    }),
    ...(search !== undefined &&
      search.length > 0 && {
        OR: [
          { invoiceNumber: { contains: search, mode: "insensitive" } },
          { customer: { name: { contains: search, mode: "insensitive" } } },
          { customer: { phone: { contains: search, mode: "insensitive" } } },
          { customer: { gstin: { contains: search, mode: "insensitive" } } },
          { order: { orderNumber: { contains: search, mode: "insensitive" } } },
        ],
      }),
  };

  const [items, total] = await Promise.all([
    prisma.salesInvoice.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      select: invoiceSelect,
    }),
    prisma.salesInvoice.count({ where }),
  ]);

  return {
    items,
    pagination: buildPaginationMeta(page, limit, total),
  };
};

export const getInvoiceById = async (
  invoiceId: string,
  actor: InvoiceActorContext,
) => {
  const invoice = await prisma.salesInvoice.findUnique({
    where: { id: invoiceId },
    select: invoiceSelect,
  });

  if (!invoice) {
    throw new AppError(404, "Invoice not found");
  }

  if (!actor.isStaffOrAdmin) {
    if (invoice.customer.userId !== actor.userId) {
      throw new AppError(403, "You do not have permission to access this invoice");
    }
    if (invoice.status === "DRAFT") {
      throw new AppError(404, "Invoice not found");
    }
  }

  return invoice;
};

// ==========================================
// UPDATES & STATUS MANAGEMENT
// ==========================================

export const updateInvoice = async (
  invoiceId: string,
  data: UpdateInvoiceInput,
) => {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.salesInvoice.findUnique({
      where: { id: invoiceId },
      select: {
        id: true,
        status: true,
        issueDate: true,
        dueDate: true,
        discountAmount: true,
        items: {
          orderBy: { id: "asc" },
          select: {
            quantity: true,
            unitPrice: true,
            gstRate: true,
          },
        },
      },
    });

    if (!existing) {
      throw new AppError(404, "Invoice not found");
    }

    if (existing.status === "VOID") {
      throw new AppError(409, "Void invoices cannot be modified");
    }

    if (
      existing.status !== "DRAFT" &&
      (data.invoiceNumber !== undefined ||
        data.discountAmount !== undefined ||
        data.issueDate !== undefined)
    ) {
      throw new AppError(
        409,
        `Cannot change invoiceNumber, issueDate, or discountAmount once invoice status is ${existing.status}`,
      );
    }

    if (data.invoiceNumber !== undefined) {
      await ensureUniqueInvoiceNumber(tx, data.invoiceNumber, invoiceId);
    }

    const nextIssueDate =
      data.issueDate !== undefined ? data.issueDate : existing.issueDate;
    const nextDueDate =
      data.dueDate !== undefined ? data.dueDate : existing.dueDate;

    validateDateOrder(nextIssueDate, nextDueDate);

    let recalculated:
      | {
          subtotal: Prisma.Decimal;
          discountAmount: Prisma.Decimal;
          taxAmount: Prisma.Decimal;
          totalAmount: Prisma.Decimal;
        }
      | undefined;

    if (data.discountAmount !== undefined) {
      const totals = calculateDocumentTotals(
        existing.items,
        new Prisma.Decimal(data.discountAmount),
      );
      recalculated = {
        subtotal: totals.subtotal,
        discountAmount: totals.discountAmount,
        taxAmount: totals.taxAmount,
        totalAmount: totals.totalAmount,
      };
    }

    return tx.salesInvoice.update({
      where: { id: invoiceId },
      data: {
        ...(data.invoiceNumber !== undefined && {
          invoiceNumber: data.invoiceNumber,
        }),
        ...(data.issueDate !== undefined && { issueDate: data.issueDate }),
        ...(data.dueDate !== undefined && { dueDate: data.dueDate }),
        ...(data.notes !== undefined && { notes: data.notes }),
        ...(recalculated !== undefined && recalculated),
      },
      select: invoiceSelect,
    });
  });
};

export const updateInvoiceStatus = async (
  invoiceId: string,
  data: UpdateInvoiceStatusInput,
  actor: InvoiceActorContext,
) => {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.salesInvoice.findUnique({
      where: { id: invoiceId },
      select: {
        id: true,
        status: true,
        issueDate: true,
        dueDate: true,
        _count: {
          select: {
            allocations: true,
          },
        },
      },
    });

    if (!existing) {
      throw new AppError(404, "Invoice not found");
    }

    if (existing.status === data.status) {
      return tx.salesInvoice.findUniqueOrThrow({
        where: { id: invoiceId },
        select: invoiceSelect,
      });
    }

    const allowedNext = VALID_INVOICE_TRANSITIONS[existing.status];
    if (!allowedNext.includes(data.status)) {
      throw new AppError(
        409,
        `Invalid invoice status transition from ${existing.status} to ${data.status}`,
      );
    }

    if (
      data.status === "VOID" &&
      existing.status !== "DRAFT" &&
      !actor.isAdmin
    ) {
      throw new AppError(403, "Only an admin can void an issued invoice");
    }

    if (data.status === "VOID" && existing._count.allocations > 0) {
      throw new AppError(
        409,
        "Cannot void an invoice that has payment allocations",
      );
    }

    const nextIssueDate =
      data.status === "ISSUED"
        ? (data.issueDate ?? existing.issueDate ?? new Date())
        : (data.issueDate ?? existing.issueDate);
    const nextDueDate = data.dueDate ?? existing.dueDate;

    validateDateOrder(nextIssueDate, nextDueDate);

    return tx.salesInvoice.update({
      where: { id: invoiceId },
      data: {
        status: data.status,
        ...(nextIssueDate !== null &&
          nextIssueDate !== undefined && { issueDate: nextIssueDate }),
        ...(data.dueDate !== undefined && { dueDate: data.dueDate }),
      },
      select: invoiceSelect,
    });
  });
};

export const deleteInvoice = async (invoiceId: string) => {
  const existing = await prisma.salesInvoice.findUnique({
    where: { id: invoiceId },
    select: {
      id: true,
      status: true,
      _count: {
        select: {
          allocations: true,
        },
      },
    },
  });

  if (!existing) {
    throw new AppError(404, "Invoice not found");
  }

  if (existing.status !== "DRAFT") {
    throw new AppError(
      409,
      "Only DRAFT invoices can be deleted. Mark issued invoices as VOID instead.",
    );
  }

  if (existing._count.allocations > 0) {
    throw new AppError(
      409,
      "Cannot delete an invoice that has payment allocations",
    );
  }

  await prisma.salesInvoice.delete({
    where: { id: invoiceId },
  });
};
