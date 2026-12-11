import { prisma } from "../../common/config/db/prisma.js";
import AppError from "../../common/utils/api-error.js";
import { buildPaginationMeta } from "../../common/utils/pagination.js";
import type { Prisma, StockMovementType } from "../../../generated/prisma/client";
import type {
  ListInventoryQuery,
  ListStockMovementsQuery,
  OpeningStockInput,
  RecordStockMovementInput,
  UpdateReorderLevelInput,
} from "./inventory.types.js";

const INBOUND_MOVEMENT_TYPES = new Set<StockMovementType>([
  "OPENING",
  "PURCHASE",
  "SALE_RETURN",
  "ADJUSTMENT_IN",
]);

const inventorySelect = {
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
      status: true,
      sellingPrice: true,
      category: {
        select: {
          id: true,
          name: true,
        },
      },
      brand: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  },
} satisfies Prisma.InventorySelect;

const stockMovementSelect = {
  id: true,
  productId: true,
  type: true,
  quantity: true,
  reference: true,
  notes: true,
  createdById: true,
  createdAt: true,
  product: {
    select: {
      id: true,
      sku: true,
      name: true,
    },
  },
  createdBy: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
} satisfies Prisma.StockMovementSelect;

interface ApplyStockMovementParams {
  productId: string;
  type: StockMovementType;
  quantity: number;
  reference?: string | null | undefined;
  notes?: string | null | undefined;
  createdById?: string | undefined;
  reorderLevel?: number | undefined;
}

export const applyStockMovementInTx = async (
  tx: Prisma.TransactionClient,
  params: ApplyStockMovementParams,
) => {
  const {
    productId,
    type,
    quantity,
    reference,
    notes,
    createdById,
    reorderLevel,
  } = params;

  if (quantity <= 0 || !Number.isInteger(quantity)) {
    throw new AppError(400, "Stock movement quantity must be a positive integer");
  }

  const product = await tx.product.findUnique({
    where: { id: productId },
    select: { id: true, name: true, sku: true },
  });

  if (!product) {
    throw new AppError(404, "Product not found");
  }

  if (type === "OPENING") {
    const existingOpening = await tx.stockMovement.findFirst({
      where: { productId, type: "OPENING" },
      select: { id: true },
    });

    if (existingOpening) {
      throw new AppError(
        409,
        "Opening stock has already been recorded for this product",
      );
    }
  }

  let inventory;

  if (INBOUND_MOVEMENT_TYPES.has(type)) {
    inventory = await tx.inventory.upsert({
      where: { productId },
      create: {
        productId,
        quantity,
        reorderLevel: reorderLevel ?? 0,
      },
      update: {
        quantity: { increment: quantity },
        ...(reorderLevel !== undefined && { reorderLevel }),
      },
      select: inventorySelect,
    });
  } else {
    // Atomic conditional update prevents concurrent outbound movements from driving stock negative
    const updated = await tx.inventory.updateMany({
      where: {
        productId,
        quantity: { gte: quantity },
      },
      data: {
        quantity: { decrement: quantity },
      },
    });

    if (updated.count === 0) {
      throw new AppError(
        409,
        `Insufficient stock for product ${product.name} (${product.sku})`,
      );
    }

    inventory = await tx.inventory.findUnique({
      where: { productId },
      select: inventorySelect,
    });
  }

  const movement = await tx.stockMovement.create({
    data: {
      productId,
      type,
      quantity,
      ...(reference !== undefined && { reference }),
      ...(notes !== undefined && { notes }),
      ...(createdById !== undefined && { createdById }),
    },
    select: stockMovementSelect,
  });

  return { inventory, movement };
};

export const listInventory = async (query: ListInventoryQuery) => {
  const { page, limit, search, lowStock, outOfStock, sortBy, sortOrder } = query;
  const skip = (page - 1) * limit;

  let lowStockIds: string[] | undefined;
  if (lowStock === "true") {
    const rows = await prisma.$queryRaw<Array<{ id: string }>>`
      SELECT "id" FROM "Inventory" WHERE "quantity" <= "reorderLevel"
    `;
    lowStockIds = rows.map((row) => row.id);
  } else if (lowStock === "false") {
    const rows = await prisma.$queryRaw<Array<{ id: string }>>`
      SELECT "id" FROM "Inventory" WHERE "quantity" > "reorderLevel"
    `;
    lowStockIds = rows.map((row) => row.id);
  }

  const where: Prisma.InventoryWhereInput = {
    ...(lowStockIds !== undefined && { id: { in: lowStockIds } }),
    ...(outOfStock === "true" && { quantity: 0 }),
    ...(outOfStock === "false" && { quantity: { gt: 0 } }),
    ...(search !== undefined &&
      search.length > 0 && {
        product: {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { sku: { contains: search, mode: "insensitive" } },
          ],
        },
      }),
  };

  const [items, total] = await Promise.all([
    prisma.inventory.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      select: inventorySelect,
    }),
    prisma.inventory.count({ where }),
  ]);

  return {
    items,
    pagination: buildPaginationMeta(page, limit, total),
  };
};

export const getProductInventory = async (productId: string) => {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: {
      id: true,
      sku: true,
      name: true,
      status: true,
      sellingPrice: true,
      category: { select: { id: true, name: true } },
      brand: { select: { id: true, name: true } },
    },
  });

  if (!product) {
    throw new AppError(404, "Product not found");
  }

  const [inventory, recentMovements] = await Promise.all([
    prisma.inventory.findUnique({
      where: { productId },
      select: {
        id: true,
        productId: true,
        quantity: true,
        reorderLevel: true,
        updatedAt: true,
      },
    }),
    prisma.stockMovement.findMany({
      where: { productId },
      take: 20,
      orderBy: { createdAt: "desc" },
      select: stockMovementSelect,
    }),
  ]);

  return {
    inventory: inventory ?? {
      id: null,
      productId,
      quantity: 0,
      reorderLevel: 0,
      updatedAt: null,
    },
    product,
    recentMovements,
  };
};

export const listStockMovements = async (query: ListStockMovementsQuery) => {
  const { page, limit, productId, type, search, fromDate, toDate, sortOrder } =
    query;
  const skip = (page - 1) * limit;

  const where: Prisma.StockMovementWhereInput = {
    ...(productId !== undefined && { productId }),
    ...(type !== undefined && { type }),
    ...((fromDate !== undefined || toDate !== undefined) && {
      createdAt: {
        ...(fromDate !== undefined && { gte: fromDate }),
        ...(toDate !== undefined && { lte: toDate }),
      },
    }),
    ...(search !== undefined &&
      search.length > 0 && {
        OR: [
          { reference: { contains: search, mode: "insensitive" } },
          { notes: { contains: search, mode: "insensitive" } },
          { product: { name: { contains: search, mode: "insensitive" } } },
          { product: { sku: { contains: search, mode: "insensitive" } } },
        ],
      }),
  };

  const [items, total] = await Promise.all([
    prisma.stockMovement.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: sortOrder },
      select: stockMovementSelect,
    }),
    prisma.stockMovement.count({ where }),
  ]);

  return {
    items,
    pagination: buildPaginationMeta(page, limit, total),
  };
};

export const recordOpeningStock = async (
  productId: string,
  data: OpeningStockInput,
  userId: string,
) => {
  return prisma.$transaction((tx) =>
    applyStockMovementInTx(tx, {
      productId,
      type: "OPENING",
      quantity: data.quantity,
      reorderLevel: data.reorderLevel,
      reference: data.reference,
      notes: data.notes,
      createdById: userId,
    }),
  );
};

export const recordStockMovement = async (
  productId: string,
  data: RecordStockMovementInput,
  userId: string,
) => {
  return prisma.$transaction((tx) =>
    applyStockMovementInTx(tx, {
      productId,
      type: data.type,
      quantity: data.quantity,
      reference: data.reference,
      notes: data.notes,
      createdById: userId,
    }),
  );
};

export const updateReorderLevel = async (
  productId: string,
  data: UpdateReorderLevelInput,
) => {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true },
  });

  if (!product) {
    throw new AppError(404, "Product not found");
  }

  return prisma.inventory.upsert({
    where: { productId },
    create: {
      productId,
      quantity: 0,
      reorderLevel: data.reorderLevel,
    },
    update: {
      reorderLevel: data.reorderLevel,
    },
    select: inventorySelect,
  });
};
