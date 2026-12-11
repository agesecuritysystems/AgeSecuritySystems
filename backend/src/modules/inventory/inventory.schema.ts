import { z } from "zod";
import { paginationQuerySchema } from "../../common/utils/pagination.js";

export const stockMovementTypeEnum = z.enum([
  "OPENING",
  "PURCHASE",
  "SALE",
  "SALE_RETURN",
  "PURCHASE_RETURN",
  "ADJUSTMENT_IN",
  "ADJUSTMENT_OUT",
]);

export const nonOpeningMovementTypeEnum = z.enum([
  "PURCHASE",
  "SALE",
  "SALE_RETURN",
  "PURCHASE_RETURN",
  "ADJUSTMENT_IN",
  "ADJUSTMENT_OUT",
]);

export const adjustmentMovementTypeEnum = z.enum([
  "ADJUSTMENT_IN",
  "ADJUSTMENT_OUT",
]);

export const productIdParamSchema = z.object({
  productId: z.string().trim().min(1, "Product ID is required"),
});

export const listInventoryQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
  lowStock: z.enum(["true", "false"]).optional(),
  outOfStock: z.enum(["true", "false"]).optional(),
  sortBy: z.enum(["quantity", "reorderLevel", "updatedAt"]).default("updatedAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export const listStockMovementsQuerySchema = paginationQuerySchema.extend({
  productId: z.string().trim().min(1).optional(),
  type: stockMovementTypeEnum.optional(),
  search: z.string().trim().max(100).optional(),
  fromDate: z.coerce.date().optional(),
  toDate: z.coerce.date().optional(),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

const optionalNullableText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((val) => (val === "" ? null : val))
    .nullable()
    .optional();

export const openingStockSchema = z.object({
  quantity: z.number().int().min(1, "Opening quantity must be at least 1").max(1_000_000),
  reorderLevel: z.number().int().min(0).max(1_000_000).optional(),
  reference: optionalNullableText(150),
  notes: optionalNullableText(1000),
});

export const adjustStockSchema = z.object({
  type: adjustmentMovementTypeEnum,
  quantity: z.number().int().min(1, "Adjustment quantity must be at least 1").max(1_000_000),
  reference: optionalNullableText(150),
  notes: optionalNullableText(1000),
});

export const recordStockMovementSchema = z.object({
  type: nonOpeningMovementTypeEnum,
  quantity: z.number().int().min(1, "Movement quantity must be at least 1").max(1_000_000),
  reference: optionalNullableText(150),
  notes: optionalNullableText(1000),
});

export const updateReorderLevelSchema = z.object({
  reorderLevel: z.number().int().min(0, "Reorder level must be 0 or greater").max(1_000_000),
});
