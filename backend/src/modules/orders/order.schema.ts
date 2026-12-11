import { z } from "zod";
import { createDecimalSchema } from "../../common/utils/decimal.js";
import { paginationQuerySchema } from "../../common/utils/pagination.js";

export const orderStatusEnum = z.enum([
  "DRAFT",
  "PENDING",
  "CONFIRMED",
  "FULFILLED",
  "CANCELLED",
]);

const moneySchema = createDecimalSchema({
  label: "amount",
  min: 0,
  max: 9999999999.99,
});

const gstRateSchema = createDecimalSchema({
  label: "gstRate",
  min: 0,
  max: 100,
});

const optionalNullableNotes = z
  .string()
  .trim()
  .max(2000)
  .transform((val) => (val === "" ? null : val))
  .nullable()
  .optional();

export const staffOrderItemInputSchema = z.object({
  productId: z.string().trim().min(1, "Product ID is required"),
  quantity: z.number().int().min(1, "Quantity must be at least 1").max(100_000),
  unitPrice: moneySchema.optional(),
  gstRate: gstRateSchema.optional(),
});

export const customerOrderItemInputSchema = z.object({
  productId: z.string().trim().min(1, "Product ID is required"),
  quantity: z.number().int().min(1, "Quantity must be at least 1").max(100_000),
});

export const createOrderSchema = z.object({
  customerId: z.string().trim().min(1, "Customer ID is required"),
  orderNumber: z.string().trim().min(1).max(60).optional(),
  status: z.enum(["DRAFT", "PENDING", "CONFIRMED"]).default("PENDING"),
  orderDate: z.coerce.date().optional(),
  discountAmount: moneySchema.optional(),
  notes: optionalNullableNotes,
  items: z
    .array(staffOrderItemInputSchema)
    .min(1, "Order must include at least one item")
    .max(100),
});

export const createMyOrderSchema = z.object({
  status: z.enum(["DRAFT", "PENDING"]).default("PENDING"),
  notes: optionalNullableNotes,
  items: z
    .array(customerOrderItemInputSchema)
    .min(1, "Order must include at least one item")
    .max(100),
});

export const updateOrderSchema = z
  .object({
    orderDate: z.coerce.date().optional(),
    discountAmount: moneySchema.optional(),
    notes: optionalNullableNotes,
  })
  .refine(
    (data) =>
      data.orderDate !== undefined ||
      data.discountAmount !== undefined ||
      data.notes !== undefined,
    {
      message: "At least one field must be provided",
    },
  );

export const updateOrderStatusSchema = z.object({
  status: orderStatusEnum,
});

export const updateOrderItemSchema = z
  .object({
    quantity: z.number().int().min(1, "Quantity must be at least 1").max(100_000).optional(),
    unitPrice: moneySchema.optional(),
    gstRate: gstRateSchema.optional(),
  })
  .refine(
    (data) =>
      data.quantity !== undefined ||
      data.unitPrice !== undefined ||
      data.gstRate !== undefined,
    {
      message: "At least one field must be provided",
    },
  );

export const listOrdersQuerySchema = paginationQuerySchema.extend({
  status: orderStatusEnum.optional(),
  customerId: z.string().trim().min(1).optional(),
  search: z.string().trim().max(100).optional(),
  fromDate: z.coerce.date().optional(),
  toDate: z.coerce.date().optional(),
  sortBy: z
    .enum(["orderDate", "createdAt", "totalAmount", "orderNumber"])
    .default("orderDate"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export const listMyOrdersQuerySchema = paginationQuerySchema.extend({
  status: orderStatusEnum.optional(),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export const orderIdParamSchema = z.object({
  orderId: z.string().trim().min(1, "Order ID is required"),
});

export const orderItemParamsSchema = z.object({
  orderId: z.string().trim().min(1, "Order ID is required"),
  itemId: z.string().trim().min(1, "Order item ID is required"),
});
