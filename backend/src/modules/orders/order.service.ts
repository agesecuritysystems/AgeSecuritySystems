import { prisma } from "../../common/config/db/prisma.js";
import AppError from "../../common/utils/api-error.js";
import { buildPaginationMeta } from "../../common/utils/pagination.js";
import { calculateDocumentTotals } from "../../common/utils/pricing.js";
import { formatNextSequenceNumber } from "../../common/utils/document-number.js";
import { Prisma, type OrderStatus } from "../../../generated/prisma/client";
import { applyStockMovementInTx } from "../inventory/inventory.service.js";
import type {
  CreateOrderInput,
  CreateMyOrderInput,
  UpdateOrderInput,
  UpdateOrderStatusInput,
  AddOrderItemInput,
  UpdateOrderItemInput,
  ListOrdersQuery,
  ListMyOrdersQuery,
  OrderActorContext,
} from "./order.types.js";

const orderItemSelect = {
  id: true,
  orderId: true,
  productId: true,
  productName: true,
  sku: true,
  quantity: true,
  unitPrice: true,
  gstRate: true,
  lineTotal: true,
} satisfies Prisma.SalesOrderItemSelect;

const orderSelect = {
  id: true,
  orderNumber: true,
  customerId: true,
  status: true,
  orderDate: true,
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
  items: {
    orderBy: { id: "asc" },
    select: orderItemSelect,
  },
  invoices: {
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      invoiceNumber: true,
      status: true,
      totalAmount: true,
    },
  },
} satisfies Prisma.SalesOrderSelect;

const EDITABLE_ORDER_STATUSES = new Set<OrderStatus>(["DRAFT", "PENDING"]);

const VALID_ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  DRAFT: ["PENDING", "CONFIRMED", "CANCELLED"],
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["FULFILLED", "CANCELLED"],
  FULFILLED: [],
  CANCELLED: [],
};

const isOrderNumberUniqueConflict = (err: unknown): boolean => {
  if (!(err instanceof Prisma.PrismaClientKnownRequestError) || err.code !== "P2002") {
    return false;
  }
  const target = Array.isArray(err.meta?.target) ? err.meta.target : [];
  return target.includes("orderNumber");
};

const generateNextOrderNumber = async (tx: Prisma.TransactionClient): Promise<string> => {
  const yearPrefix = `ORD-${new Date().getFullYear()}-`;
  const latest = await tx.salesOrder.findFirst({
    where: {
      orderNumber: { startsWith: yearPrefix },
    },
    orderBy: { orderNumber: "desc" },
    select: { orderNumber: true },
  });

  return formatNextSequenceNumber("ORD", latest?.orderNumber);
};

interface NormalizedLineItem {
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: Prisma.Decimal;
  gstRate: Prisma.Decimal;
}

const buildNormalizedItems = async (
  tx: Prisma.TransactionClient,
  rawItems: Array<{
    productId: string;
    quantity: number;
    unitPrice?: string | undefined;
    gstRate?: string | undefined;
  }>,
  allowPriceOverride: boolean,
): Promise<NormalizedLineItem[]> => {
  const mergedByKey = new Map<
    string,
    {
      productId: string;
      quantity: number;
      unitPrice?: string | undefined;
      gstRate?: string | undefined;
    }
  >();

  for (const item of rawItems) {
    const key = allowPriceOverride
      ? `${item.productId}::${item.unitPrice ?? ""}::${item.gstRate ?? ""}`
      : item.productId;
    const existing = mergedByKey.get(key);
    if (existing) {
      existing.quantity += item.quantity;
    } else {
      mergedByKey.set(key, { ...item });
    }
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
  const normalized: NormalizedLineItem[] = [];

  for (const item of mergedByKey.values()) {
    const product = productMap.get(item.productId);
    if (!product) {
      throw new AppError(404, `Product not found: ${item.productId}`);
    }
    if (product.status !== "ACTIVE") {
      throw new AppError(
        400,
        `Product ${product.name} (${product.sku}) is not active and cannot be ordered`,
      );
    }

    const unitPrice =
      allowPriceOverride && item.unitPrice !== undefined
        ? new Prisma.Decimal(item.unitPrice)
        : product.sellingPrice;

    const gstRate =
      allowPriceOverride && item.gstRate !== undefined
        ? new Prisma.Decimal(item.gstRate)
        : product.gstRate;

    normalized.push({
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      quantity: item.quantity,
      unitPrice,
      gstRate,
    });
  }

  return normalized;
};

const recalculateAndPersistOrderTotals = async (
  tx: Prisma.TransactionClient,
  orderId: string,
  discountAmountOverride?: Prisma.Decimal,
) => {
  const order = await tx.salesOrder.findUnique({
    where: { id: orderId },
    select: {
      id: true,
      discountAmount: true,
      items: {
        orderBy: { id: "asc" },
        select: {
          id: true,
          quantity: true,
          unitPrice: true,
          gstRate: true,
        },
      },
    },
  });

  if (!order) {
    throw new AppError(404, "Sales order not found");
  }

  const discountToApply = discountAmountOverride ?? order.discountAmount;
  const totals = calculateDocumentTotals(order.items, discountToApply);

  await Promise.all(
    order.items.map((item, idx) =>
      tx.salesOrderItem.update({
        where: { id: item.id },
        data: { lineTotal: totals.lineTotals[idx] ?? new Prisma.Decimal(0) },
      }),
    ),
  );

  return tx.salesOrder.update({
    where: { id: orderId },
    data: {
      subtotal: totals.subtotal,
      discountAmount: totals.discountAmount,
      taxAmount: totals.taxAmount,
      totalAmount: totals.totalAmount,
    },
    select: orderSelect,
  });
};

const authorizeOrderAccess = async (
  orderId: string,
  actor: OrderActorContext,
) => {
  const order = await prisma.salesOrder.findUnique({
    where: { id: orderId },
    select: {
      id: true,
      orderNumber: true,
      status: true,
      customer: {
        select: {
          userId: true,
        },
      },
    },
  });

  if (!order) {
    throw new AppError(404, "Sales order not found");
  }

  if (!actor.isStaffOrAdmin && order.customer.userId !== actor.userId) {
    throw new AppError(403, "You do not have permission to access this order");
  }

  return order;
};

interface CreateOrderInternalParams {
  customerId: string;
  orderNumber?: string | undefined;
  status: "DRAFT" | "PENDING" | "CONFIRMED";
  orderDate?: Date | undefined;
  discountAmount?: string | undefined;
  notes?: string | null | undefined;
  items: Array<{
    productId: string;
    quantity: number;
    unitPrice?: string | undefined;
    gstRate?: string | undefined;
  }>;
  allowPriceOverride: boolean;
  createdById: string;
}

const createOrderInternal = async (params: CreateOrderInternalParams) => {
  const maxAttempts = params.orderNumber ? 1 : 5;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      return await prisma.$transaction(async (tx) => {
        const customer = await tx.customer.findUnique({
          where: { id: params.customerId },
          select: { id: true },
        });

        if (!customer) {
          throw new AppError(404, "Customer not found");
        }

        if (params.orderNumber) {
          const existingOrder = await tx.salesOrder.findUnique({
            where: { orderNumber: params.orderNumber },
            select: { id: true },
          });
          if (existingOrder) {
            throw new AppError(409, "An order with this orderNumber already exists");
          }
        }

        const normalizedItems = await buildNormalizedItems(
          tx,
          params.items,
          params.allowPriceOverride,
        );

        const totals = calculateDocumentTotals(
          normalizedItems,
          params.discountAmount,
        );

        const orderNumber =
          params.orderNumber ?? (await generateNextOrderNumber(tx));

        const created = await tx.salesOrder.create({
          data: {
            orderNumber,
            customerId: params.customerId,
            status: params.status,
            ...(params.orderDate !== undefined && { orderDate: params.orderDate }),
            subtotal: totals.subtotal,
            discountAmount: totals.discountAmount,
            taxAmount: totals.taxAmount,
            totalAmount: totals.totalAmount,
            ...(params.notes !== undefined && { notes: params.notes }),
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
          select: orderSelect,
        });

        // Deduct inventory immediately if created directly as CONFIRMED
        if (params.status === "CONFIRMED") {
          for (const item of normalizedItems) {
            await applyStockMovementInTx(tx, {
              productId: item.productId,
              type: "SALE",
              quantity: item.quantity,
              reference: created.orderNumber,
              notes: `Stock reserved for confirmed order ${created.orderNumber}`,
              createdById: params.createdById,
            });
          }
        }

        return created;
      });
    } catch (err) {
      if (!params.orderNumber && isOrderNumberUniqueConflict(err) && attempt < maxAttempts - 1) {
        continue;
      }
      throw err;
    }
  }

  throw new AppError(409, "Unable to generate a unique order number, please retry");
};

// ==========================================
// SELF-SERVICE (/me)
// ==========================================

export const listMyOrders = async (userId: string, query: ListMyOrdersQuery) => {
  const customer = await prisma.customer.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!customer) {
    throw new AppError(404, "Customer profile not found for this account");
  }

  const { page, limit, status, sortOrder } = query;
  const skip = (page - 1) * limit;

  const where: Prisma.SalesOrderWhereInput = {
    customerId: customer.id,
    ...(status !== undefined && { status }),
  };

  const [items, total] = await Promise.all([
    prisma.salesOrder.findMany({
      where,
      skip,
      take: limit,
      orderBy: { orderDate: sortOrder },
      select: orderSelect,
    }),
    prisma.salesOrder.count({ where }),
  ]);

  return {
    items,
    pagination: buildPaginationMeta(page, limit, total),
  };
};

export const createMyOrder = async (userId: string, data: CreateMyOrderInput) => {
  const customer = await prisma.customer.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!customer) {
    throw new AppError(
      404,
      "Customer profile not found. Please create your customer profile before placing an order.",
    );
  }

  return createOrderInternal({
    customerId: customer.id,
    status: data.status,
    notes: data.notes,
    items: data.items,
    allowPriceOverride: false,
    createdById: userId,
  });
};

// ==========================================
// SALES ORDERS
// ==========================================

export const listOrders = async (query: ListOrdersQuery) => {
  const {
    page,
    limit,
    status,
    customerId,
    search,
    fromDate,
    toDate,
    sortBy,
    sortOrder,
  } = query;

  const skip = (page - 1) * limit;

  const where: Prisma.SalesOrderWhereInput = {
    ...(status !== undefined && { status }),
    ...(customerId !== undefined && { customerId }),
    ...((fromDate !== undefined || toDate !== undefined) && {
      orderDate: {
        ...(fromDate !== undefined && { gte: fromDate }),
        ...(toDate !== undefined && { lte: toDate }),
      },
    }),
    ...(search !== undefined &&
      search.length > 0 && {
        OR: [
          { orderNumber: { contains: search, mode: "insensitive" } },
          { customer: { name: { contains: search, mode: "insensitive" } } },
          { customer: { phone: { contains: search, mode: "insensitive" } } },
          { customer: { gstin: { contains: search, mode: "insensitive" } } },
        ],
      }),
  };

  const [items, total] = await Promise.all([
    prisma.salesOrder.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      select: orderSelect,
    }),
    prisma.salesOrder.count({ where }),
  ]);

  return {
    items,
    pagination: buildPaginationMeta(page, limit, total),
  };
};

export const getOrderById = async (orderId: string, actor: OrderActorContext) => {
  await authorizeOrderAccess(orderId, actor);

  const order = await prisma.salesOrder.findUnique({
    where: { id: orderId },
    select: orderSelect,
  });

  if (!order) {
    throw new AppError(404, "Sales order not found");
  }

  return order;
};

export const createOrder = async (data: CreateOrderInput, userId: string) => {
  return createOrderInternal({
    customerId: data.customerId,
    orderNumber: data.orderNumber,
    status: data.status,
    orderDate: data.orderDate,
    discountAmount: data.discountAmount,
    notes: data.notes,
    items: data.items,
    allowPriceOverride: true,
    createdById: userId,
  });
};

export const updateOrder = async (orderId: string, data: UpdateOrderInput) => {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.salesOrder.findUnique({
      where: { id: orderId },
      select: { id: true, status: true },
    });

    if (!existing) {
      throw new AppError(404, "Sales order not found");
    }

    if (existing.status === "CANCELLED") {
      throw new AppError(409, "Cancelled orders cannot be modified");
    }

    if (
      !EDITABLE_ORDER_STATUSES.has(existing.status) &&
      (data.discountAmount !== undefined || data.orderDate !== undefined)
    ) {
      throw new AppError(
        409,
        `Cannot modify discount or orderDate once order is ${existing.status}`,
      );
    }

    await tx.salesOrder.update({
      where: { id: orderId },
      data: {
        ...(data.orderDate !== undefined && { orderDate: data.orderDate }),
        ...(data.notes !== undefined && { notes: data.notes }),
      },
    });

    if (data.discountAmount !== undefined) {
      return recalculateAndPersistOrderTotals(
        tx,
        orderId,
        new Prisma.Decimal(data.discountAmount),
      );
    }

    return tx.salesOrder.findUniqueOrThrow({
      where: { id: orderId },
      select: orderSelect,
    });
  });
};

export const updateOrderStatus = async (
  orderId: string,
  data: UpdateOrderStatusInput,
  actor: OrderActorContext,
) => {
  await authorizeOrderAccess(orderId, actor);

  if (!actor.isStaffOrAdmin && data.status !== "CANCELLED") {
    throw new AppError(
      403,
      "Only staff or admin can move orders to this status",
    );
  }

  return prisma.$transaction(async (tx) => {
    const existing = await tx.salesOrder.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        items: {
          select: {
            productId: true,
            quantity: true,
          },
        },
        invoices: {
          where: { status: { not: "VOID" } },
          select: { id: true },
        },
      },
    });

    if (!existing) {
      throw new AppError(404, "Sales order not found");
    }

    if (!actor.isStaffOrAdmin && !EDITABLE_ORDER_STATUSES.has(existing.status)) {
      throw new AppError(
        403,
        "You can only cancel orders that are still DRAFT or PENDING",
      );
    }

    if (existing.status === data.status) {
      return tx.salesOrder.findUniqueOrThrow({
        where: { id: orderId },
        select: orderSelect,
      });
    }

    const allowedNext = VALID_ORDER_TRANSITIONS[existing.status];
    if (!allowedNext.includes(data.status)) {
      throw new AppError(
        409,
        `Invalid order status transition from ${existing.status} to ${data.status}`,
      );
    }

    if (data.status === "CANCELLED" && existing.invoices.length > 0) {
      throw new AppError(
        409,
        "Cannot cancel an order that has active invoices. Void the invoice first.",
      );
    }

    // Deduct stock when moving from DRAFT/PENDING into CONFIRMED
    if (
      EDITABLE_ORDER_STATUSES.has(existing.status) &&
      data.status === "CONFIRMED"
    ) {
      for (const item of existing.items) {
        await applyStockMovementInTx(tx, {
          productId: item.productId,
          type: "SALE",
          quantity: item.quantity,
          reference: existing.orderNumber,
          notes: `Stock deducted on order confirmation (${existing.orderNumber})`,
          createdById: actor.userId,
        });
      }
    }

    // Restore stock if cancelling an already CONFIRMED order
    if (existing.status === "CONFIRMED" && data.status === "CANCELLED") {
      for (const item of existing.items) {
        await applyStockMovementInTx(tx, {
          productId: item.productId,
          type: "SALE_RETURN",
          quantity: item.quantity,
          reference: existing.orderNumber,
          notes: `Stock restored on order cancellation (${existing.orderNumber})`,
          createdById: actor.userId,
        });
      }
    }

    return tx.salesOrder.update({
      where: { id: orderId },
      data: { status: data.status },
      select: orderSelect,
    });
  });
};

export const deleteOrder = async (orderId: string) => {
  const existing = await prisma.salesOrder.findUnique({
    where: { id: orderId },
    select: {
      id: true,
      status: true,
      _count: {
        select: {
          invoices: true,
        },
      },
    },
  });

  if (!existing) {
    throw new AppError(404, "Sales order not found");
  }

  if (existing.status !== "DRAFT" && existing.status !== "CANCELLED") {
    throw new AppError(
      409,
      "Only DRAFT or CANCELLED orders can be deleted",
    );
  }

  if (existing._count.invoices > 0) {
    throw new AppError(
      409,
      "Cannot delete an order that has linked invoices",
    );
  }

  await prisma.salesOrder.delete({
    where: { id: orderId },
  });
};

// ==========================================
// ORDER ITEMS
// ==========================================

export const addOrderItem = async (
  orderId: string,
  data: AddOrderItemInput,
  actor: OrderActorContext,
) => {
  await authorizeOrderAccess(orderId, actor);

  if (
    !actor.isStaffOrAdmin &&
    (data.unitPrice !== undefined || data.gstRate !== undefined)
  ) {
    throw new AppError(
      403,
      "Only staff or admin can override unitPrice or gstRate",
    );
  }

  return prisma.$transaction(async (tx) => {
    const order = await tx.salesOrder.findUnique({
      where: { id: orderId },
      select: { id: true, status: true },
    });

    if (!order) {
      throw new AppError(404, "Sales order not found");
    }

    if (!EDITABLE_ORDER_STATUSES.has(order.status)) {
      throw new AppError(
        409,
        `Cannot add products to an order with status ${order.status}`,
      );
    }

    const [normalized] = await buildNormalizedItems(
      tx,
      [data],
      actor.isStaffOrAdmin,
    );

    if (!normalized) {
      throw new AppError(400, "Invalid order item");
    }

    const existingMatchingItem = await tx.salesOrderItem.findFirst({
      where: {
        orderId,
        productId: normalized.productId,
        unitPrice: normalized.unitPrice,
        gstRate: normalized.gstRate,
      },
      select: { id: true, quantity: true },
    });

    if (existingMatchingItem) {
      const nextQuantity = existingMatchingItem.quantity + normalized.quantity;
      const lineTotal = normalized.unitPrice
        .mul(nextQuantity)
        .toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);

      await tx.salesOrderItem.update({
        where: { id: existingMatchingItem.id },
        data: {
          quantity: nextQuantity,
          lineTotal,
        },
      });
    } else {
      const lineTotal = normalized.unitPrice
        .mul(normalized.quantity)
        .toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);

      await tx.salesOrderItem.create({
        data: {
          orderId,
          productId: normalized.productId,
          productName: normalized.productName,
          sku: normalized.sku,
          quantity: normalized.quantity,
          unitPrice: normalized.unitPrice,
          gstRate: normalized.gstRate,
          lineTotal,
        },
      });
    }

    return recalculateAndPersistOrderTotals(tx, orderId);
  });
};

export const updateOrderItem = async (
  orderId: string,
  itemId: string,
  data: UpdateOrderItemInput,
  actor: OrderActorContext,
) => {
  await authorizeOrderAccess(orderId, actor);

  if (
    !actor.isStaffOrAdmin &&
    (data.unitPrice !== undefined || data.gstRate !== undefined)
  ) {
    throw new AppError(
      403,
      "Only staff or admin can override unitPrice or gstRate",
    );
  }

  return prisma.$transaction(async (tx) => {
    const order = await tx.salesOrder.findUnique({
      where: { id: orderId },
      select: { id: true, status: true },
    });

    if (!order) {
      throw new AppError(404, "Sales order not found");
    }

    if (!EDITABLE_ORDER_STATUSES.has(order.status)) {
      throw new AppError(
        409,
        `Cannot modify items of an order with status ${order.status}`,
      );
    }

    const existingItem = await tx.salesOrderItem.findFirst({
      where: { id: itemId, orderId },
      select: {
        id: true,
        quantity: true,
        unitPrice: true,
        gstRate: true,
      },
    });

    if (!existingItem) {
      throw new AppError(404, "Order item not found");
    }

    const nextQuantity = data.quantity ?? existingItem.quantity;
    const nextUnitPrice =
      data.unitPrice !== undefined
        ? new Prisma.Decimal(data.unitPrice)
        : existingItem.unitPrice;
    const nextGstRate =
      data.gstRate !== undefined
        ? new Prisma.Decimal(data.gstRate)
        : existingItem.gstRate;

    const nextLineTotal = nextUnitPrice
      .mul(nextQuantity)
      .toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);

    await tx.salesOrderItem.update({
      where: { id: itemId },
      data: {
        quantity: nextQuantity,
        unitPrice: nextUnitPrice,
        gstRate: nextGstRate,
        lineTotal: nextLineTotal,
      },
    });

    return recalculateAndPersistOrderTotals(tx, orderId);
  });
};

export const removeOrderItem = async (
  orderId: string,
  itemId: string,
  actor: OrderActorContext,
) => {
  await authorizeOrderAccess(orderId, actor);

  return prisma.$transaction(async (tx) => {
    const order = await tx.salesOrder.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        status: true,
        _count: { select: { items: true } },
      },
    });

    if (!order) {
      throw new AppError(404, "Sales order not found");
    }

    if (!EDITABLE_ORDER_STATUSES.has(order.status)) {
      throw new AppError(
        409,
        `Cannot remove items from an order with status ${order.status}`,
      );
    }

    const existingItem = await tx.salesOrderItem.findFirst({
      where: { id: itemId, orderId },
      select: { id: true },
    });

    if (!existingItem) {
      throw new AppError(404, "Order item not found");
    }

    if (order._count.items <= 1) {
      throw new AppError(
        400,
        "Order must contain at least one item. Cancel or delete the order instead.",
      );
    }

    await tx.salesOrderItem.delete({
      where: { id: itemId },
    });

    return recalculateAndPersistOrderTotals(tx, orderId);
  });
};
