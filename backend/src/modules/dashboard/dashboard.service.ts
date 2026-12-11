import { prisma } from "../../common/config/db/prisma.js";
import { buildPaginationMeta } from "../../common/utils/pagination.js";
import { Prisma } from "../../../generated/prisma/client";
import { listOutstandingCustomers } from "../payments/payment.service.js";
import type {
  DashboardRangeQuery,
  DashboardStockAlertsQuery,
  DashboardOutstandingQuery,
} from "./dashboard.types.js";

const ZERO = new Prisma.Decimal(0);

const toMoney = (value: Prisma.Decimal | null | undefined): string => {
  return (value ?? ZERO)
    .toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP)
    .toFixed(2);
};

export const getDashboardOverview = async (query: DashboardRangeQuery) => {
  const { fromDate, toDate, limit } = query;
  const now = new Date();

  const invoiceDateFilter: Prisma.SalesInvoiceWhereInput =
    fromDate !== undefined || toDate !== undefined
      ? {
          issueDate: {
            ...(fromDate !== undefined && { gte: fromDate }),
            ...(toDate !== undefined && { lte: toDate }),
          },
        }
      : {};

  const orderDateFilter: Prisma.SalesOrderWhereInput =
    fromDate !== undefined || toDate !== undefined
      ? {
          orderDate: {
            ...(fromDate !== undefined && { gte: fromDate }),
            ...(toDate !== undefined && { lte: toDate }),
          },
        }
      : {};

  const paymentDateFilter: Prisma.PaymentWhereInput =
    fromDate !== undefined || toDate !== undefined
      ? {
          paymentDate: {
            ...(fromDate !== undefined && { gte: fromDate }),
            ...(toDate !== undefined && { lte: toDate }),
          },
        }
      : {};

  const [
    salesInvoiceGroups,
    salesTotals,
    orderGroups,
    recentOrders,
    inventoryAggregate,
    lowStockRows,
    outOfStockCount,
    paymentStatusGroups,
    paymentMethodGroups,
    allTimeInvoiced,
    allTimeCompletedPayments,
    openInvoicesForDue,
    customerGroups,
    dealerGroups,
    productGroups,
    serviceRequestGroups,
    openUrgentServiceCount,
  ] = await Promise.all([
    prisma.salesInvoice.groupBy({
      by: ["status"],
      where: invoiceDateFilter,
      _count: { id: true },
      _sum: { totalAmount: true },
    }),
    prisma.salesInvoice.aggregate({
      where: {
        ...invoiceDateFilter,
        status: { in: ["ISSUED", "PARTIALLY_PAID", "PAID"] },
      },
      _count: { id: true },
      _sum: {
        subtotal: true,
        discountAmount: true,
        taxAmount: true,
        totalAmount: true,
      },
    }),
    prisma.salesOrder.groupBy({
      by: ["status"],
      where: orderDateFilter,
      _count: { id: true },
      _sum: { totalAmount: true },
    }),
    prisma.salesOrder.findMany({
      where: orderDateFilter,
      take: limit,
      orderBy: { orderDate: "desc" },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        orderDate: true,
        totalAmount: true,
        customer: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    }),
    prisma.inventory.aggregate({
      where: { product: { status: "ACTIVE" } },
      _count: { id: true },
      _sum: { quantity: true },
    }),
    prisma.$queryRaw<Array<{ id: string }>>`
      SELECT i."id"
      FROM "Inventory" i
      INNER JOIN "Product" p ON p."id" = i."productId"
      WHERE p."status" = 'ACTIVE' AND i."quantity" <= i."reorderLevel"
      ORDER BY i."quantity" ASC
    `,
    prisma.inventory.count({
      where: {
        quantity: 0,
        product: { status: "ACTIVE" },
      },
    }),
    prisma.payment.groupBy({
      by: ["status"],
      where: paymentDateFilter,
      _count: { id: true },
      _sum: { amount: true },
    }),
    prisma.payment.groupBy({
      by: ["method"],
      where: {
        ...paymentDateFilter,
        status: "COMPLETED",
      },
      _count: { id: true },
      _sum: { amount: true },
    }),
    prisma.salesInvoice.aggregate({
      where: { status: { in: ["ISSUED", "PARTIALLY_PAID", "PAID"] } },
      _sum: { totalAmount: true },
    }),
    prisma.payment.aggregate({
      where: { status: "COMPLETED" },
      _sum: { amount: true },
    }),
    prisma.salesInvoice.findMany({
      where: { status: { in: ["ISSUED", "PARTIALLY_PAID"] } },
      select: {
        id: true,
        dueDate: true,
        totalAmount: true,
        allocations: {
          where: { payment: { status: "COMPLETED" } },
          select: { amount: true },
        },
      },
    }),
    prisma.customer.groupBy({
      by: ["type"],
      _count: { id: true },
    }),
    prisma.dealer.groupBy({
      by: ["status"],
      _count: { id: true },
    }),
    prisma.product.groupBy({
      by: ["status"],
      _count: { id: true },
    }),
    prisma.serviceRequest.groupBy({
      by: ["status"],
      _count: { id: true },
    }),
    prisma.serviceRequest.count({
      where: {
        priority: "URGENT",
        status: { notIn: ["COMPLETED", "CANCELLED"] },
      },
    }),
  ]);

  const lowStockIds = lowStockRows.map((r) => r.id);
  const lowStockAlerts =
    lowStockIds.length > 0
      ? await prisma.inventory.findMany({
          where: { id: { in: lowStockIds.slice(0, limit) } },
          orderBy: { quantity: "asc" },
          select: {
            productId: true,
            quantity: true,
            reorderLevel: true,
            updatedAt: true,
            product: {
              select: {
                id: true,
                sku: true,
                name: true,
                category: { select: { id: true, name: true } },
                brand: { select: { id: true, name: true } },
              },
            },
          },
        })
      : [];

  let totalOrders = 0;
  let activeOrderValue = ZERO;
  const ordersByStatus: Record<string, { count: number; totalAmount: string }> = {};
  for (const group of orderGroups) {
    totalOrders += group._count.id;
    if (group.status !== "CANCELLED") {
      activeOrderValue = activeOrderValue.plus(group._sum.totalAmount ?? ZERO);
    }
    ordersByStatus[group.status] = {
      count: group._count.id,
      totalAmount: toMoney(group._sum.totalAmount),
    };
  }

  const invoicesByStatus: Record<string, { count: number; totalAmount: string }> = {};
  for (const group of salesInvoiceGroups) {
    invoicesByStatus[group.status] = {
      count: group._count.id,
      totalAmount: toMoney(group._sum.totalAmount),
    };
  }

  let totalCollected = ZERO;
  let completedPaymentCount = 0;
  let pendingPaymentsAmount = ZERO;
  let pendingPaymentsCount = 0;
  for (const group of paymentStatusGroups) {
    if (group.status === "COMPLETED") {
      totalCollected = group._sum.amount ?? ZERO;
      completedPaymentCount = group._count.id;
    } else if (group.status === "PENDING") {
      pendingPaymentsAmount = group._sum.amount ?? ZERO;
      pendingPaymentsCount = group._count.id;
    }
  }

  let totalInvoiceBalanceDue = ZERO;
  let overdueInvoicesCount = 0;
  let overdueAmount = ZERO;
  for (const inv of openInvoicesForDue) {
    let paid = ZERO;
    for (const alloc of inv.allocations) {
      paid = paid.plus(alloc.amount);
    }
    const due = inv.totalAmount.minus(paid);
    if (due.gt(ZERO)) {
      totalInvoiceBalanceDue = totalInvoiceBalanceDue.plus(due);
      if (inv.dueDate && inv.dueDate.getTime() < now.getTime()) {
        overdueInvoicesCount += 1;
        overdueAmount = overdueAmount.plus(due);
      }
    }
  }

  const netCustomerOutstanding = (allTimeInvoiced._sum.totalAmount ?? ZERO).minus(
    allTimeCompletedPayments._sum.amount ?? ZERO,
  );

  const paymentsByMethod = paymentMethodGroups.map((group) => ({
    method: group.method,
    count: group._count.id,
    amount: toMoney(group._sum.amount),
  }));

  const countBy = <T extends string>(
    rows: Array<{ _count: { id: number } } & Record<string, unknown>>,
    key: string,
  ) => {
    const map: Record<string, number> = {};
    let total = 0;
    for (const row of rows) {
      const k = String(row[key]);
      map[k] = row._count.id;
      total += row._count.id;
    }
    return { total, map: map as Partial<Record<T, number>> };
  };

  const custStats = countBy<"INDIVIDUAL" | "BUSINESS">(customerGroups, "type");
  const dealerStats = countBy<"PENDING" | "ACTIVE" | "SUSPENDED">(
    dealerGroups,
    "status",
  );
  const productStats = countBy<"ACTIVE" | "INACTIVE" | "DISCONTINUED">(
    productGroups,
    "status",
  );
  const srStats = countBy<
    | "OPEN"
    | "ACKNOWLEDGED"
    | "SCHEDULED"
    | "IN_PROGRESS"
    | "WAITING_FOR_PARTS"
    | "COMPLETED"
    | "CANCELLED"
  >(serviceRequestGroups, "status");

  return {
    period: {
      fromDate: fromDate ?? null,
      toDate: toDate ?? null,
    },
    sales: {
      invoiceCount: salesTotals._count.id,
      totalSubtotal: toMoney(salesTotals._sum.subtotal),
      totalDiscountAmount: toMoney(salesTotals._sum.discountAmount),
      totalTaxAmount: toMoney(salesTotals._sum.taxAmount),
      totalSalesAmount: toMoney(salesTotals._sum.totalAmount),
      byStatus: invoicesByStatus,
    },
    orders: {
      totalOrders,
      activeOrderValue: toMoney(activeOrderValue),
      byStatus: ordersByStatus,
      recentOrders,
    },
    stockAlerts: {
      totalTrackedProducts: inventoryAggregate._count.id,
      totalUnitsInStock: inventoryAggregate._sum.quantity ?? 0,
      lowStockCount: lowStockIds.length,
      outOfStockCount,
      alerts: lowStockAlerts,
    },
    payments: {
      totalCollected: toMoney(totalCollected),
      completedPaymentCount,
      pendingPaymentsAmount: toMoney(pendingPaymentsAmount),
      pendingPaymentsCount,
      totalInvoiceBalanceDue: toMoney(totalInvoiceBalanceDue),
      netCustomerOutstanding: toMoney(netCustomerOutstanding),
      overdueInvoicesCount,
      overdueAmount: toMoney(overdueAmount),
      byMethod: paymentsByMethod,
    },
    businessStats: {
      customers: {
        total: custStats.total,
        individual: custStats.map.INDIVIDUAL ?? 0,
        business: custStats.map.BUSINESS ?? 0,
      },
      dealers: {
        total: dealerStats.total,
        pending: dealerStats.map.PENDING ?? 0,
        active: dealerStats.map.ACTIVE ?? 0,
        suspended: dealerStats.map.SUSPENDED ?? 0,
      },
      products: {
        total: productStats.total,
        active: productStats.map.ACTIVE ?? 0,
        inactive: productStats.map.INACTIVE ?? 0,
        discontinued: productStats.map.DISCONTINUED ?? 0,
      },
      serviceRequests: {
        total: srStats.total,
        open: srStats.map.OPEN ?? 0,
        acknowledged: srStats.map.ACKNOWLEDGED ?? 0,
        scheduled: srStats.map.SCHEDULED ?? 0,
        inProgress: srStats.map.IN_PROGRESS ?? 0,
        waitingForParts: srStats.map.WAITING_FOR_PARTS ?? 0,
        completed: srStats.map.COMPLETED ?? 0,
        cancelled: srStats.map.CANCELLED ?? 0,
        openUrgentCount: openUrgentServiceCount,
      },
    },
  };
};

export const getSalesAnalytics = async (query: DashboardRangeQuery) => {
  const { fromDate, toDate, limit } = query;

  const invoiceDateFilter: Prisma.SalesInvoiceWhereInput =
    fromDate !== undefined || toDate !== undefined
      ? {
          issueDate: {
            ...(fromDate !== undefined && { gte: fromDate }),
            ...(toDate !== undefined && { lte: toDate }),
          },
        }
      : {};

  const invoiceWhere: Prisma.SalesInvoiceWhereInput = {
    ...invoiceDateFilter,
    status: { in: ["ISSUED", "PARTIALLY_PAID", "PAID"] },
  };

  const [summary, topProductGroups, monthlyRows] = await Promise.all([
    prisma.salesInvoice.aggregate({
      where: invoiceWhere,
      _count: { id: true },
      _sum: {
        subtotal: true,
        discountAmount: true,
        taxAmount: true,
        totalAmount: true,
      },
    }),
    prisma.invoiceItem.groupBy({
      by: ["productId", "productName", "sku"],
      where: {
        invoice: invoiceWhere,
      },
      _sum: {
        quantity: true,
        lineTotal: true,
      },
      orderBy: {
        _sum: {
          lineTotal: "desc",
        },
      },
      take: limit,
    }),
    prisma.$queryRaw<
      Array<{
        month: string;
        invoiceCount: bigint;
        totalSales: Prisma.Decimal;
        totalTax: Prisma.Decimal;
      }>
    >`
      SELECT
        TO_CHAR(COALESCE("issueDate", "createdAt"), 'YYYY-MM') AS "month",
        COUNT("id") AS "invoiceCount",
        COALESCE(SUM("totalAmount"), 0) AS "totalSales",
        COALESCE(SUM("taxAmount"), 0) AS "totalTax"
      FROM "SalesInvoice"
      WHERE "status" IN ('ISSUED', 'PARTIALLY_PAID', 'PAID')
        ${fromDate !== undefined ? Prisma.sql`AND COALESCE("issueDate", "createdAt") >= ${fromDate}` : Prisma.empty}
        ${toDate !== undefined ? Prisma.sql`AND COALESCE("issueDate", "createdAt") <= ${toDate}` : Prisma.empty}
      GROUP BY 1
      ORDER BY 1 ASC
    `,
  ]);

  return {
    period: {
      fromDate: fromDate ?? null,
      toDate: toDate ?? null,
    },
    summary: {
      invoiceCount: summary._count.id,
      totalSubtotal: toMoney(summary._sum.subtotal),
      totalDiscountAmount: toMoney(summary._sum.discountAmount),
      totalTaxAmount: toMoney(summary._sum.taxAmount),
      totalSalesAmount: toMoney(summary._sum.totalAmount),
    },
    topProducts: topProductGroups.map((g) => ({
      productId: g.productId,
      productName: g.productName,
      sku: g.sku,
      quantitySold: g._sum.quantity ?? 0,
      revenue: toMoney(g._sum.lineTotal),
    })),
    monthlyTrend: monthlyRows.map((row) => ({
      month: row.month,
      invoiceCount: Number(row.invoiceCount),
      totalSales: toMoney(new Prisma.Decimal(row.totalSales)),
      totalTax: toMoney(new Prisma.Decimal(row.totalTax)),
    })),
  };
};

export const getStockAlerts = async (query: DashboardStockAlertsQuery) => {
  const { page, limit, onlyOutOfStock } = query;
  const skip = (page - 1) * limit;

  const where: Prisma.InventoryWhereInput =
    onlyOutOfStock === "true"
      ? {
          quantity: 0,
          product: { status: "ACTIVE" },
        }
      : {
          id: {
            in: (
              await prisma.$queryRaw<Array<{ id: string }>>`
                SELECT i."id"
                FROM "Inventory" i
                INNER JOIN "Product" p ON p."id" = i."productId"
                WHERE p."status" = 'ACTIVE' AND i."quantity" <= i."reorderLevel"
              `
            ).map((r) => r.id),
          },
        };

  const [items, total] = await Promise.all([
    prisma.inventory.findMany({
      where,
      skip,
      take: limit,
      orderBy: [{ quantity: "asc" }, { updatedAt: "asc" }],
      select: {
        id: true,
        productId: true,
        quantity: true,
        reorderLevel: true,
        updatedAt: true,
        product: {
          select: {
            id: true,
            sku: true,
            name: true,
            sellingPrice: true,
            category: { select: { id: true, name: true } },
            brand: { select: { id: true, name: true } },
          },
        },
      },
    }),
    prisma.inventory.count({ where }),
  ]);

  return {
    items,
    pagination: buildPaginationMeta(page, limit, total),
  };
};

export const getOutstandingReport = async (query: DashboardOutstandingQuery) => {
  const [customersResult, overdueInvoices] = await Promise.all([
    listOutstandingCustomers(query),
    prisma.salesInvoice.findMany({
      where: {
        status: { in: ["ISSUED", "PARTIALLY_PAID"] },
        dueDate: { lt: new Date() },
      },
      take: 20,
      orderBy: { dueDate: "asc" },
      select: {
        id: true,
        invoiceNumber: true,
        status: true,
        issueDate: true,
        dueDate: true,
        totalAmount: true,
        customer: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
        allocations: {
          where: { payment: { status: "COMPLETED" } },
          select: { amount: true },
        },
      },
    }),
  ]);

  return {
    customers: customersResult.items,
    pagination: customersResult.pagination,
    overdueInvoices: overdueInvoices.map((inv) => {
      let paid = ZERO;
      for (const alloc of inv.allocations) {
        paid = paid.plus(alloc.amount);
      }
      return {
        id: inv.id,
        invoiceNumber: inv.invoiceNumber,
        status: inv.status,
        issueDate: inv.issueDate,
        dueDate: inv.dueDate,
        totalAmount: inv.totalAmount.toFixed(2),
        paidAmount: paid.toFixed(2),
        balanceDue: inv.totalAmount.minus(paid).toFixed(2),
        customer: inv.customer,
      };
    }),
  };
};
