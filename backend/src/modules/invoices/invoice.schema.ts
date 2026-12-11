import { z } from "zod";
import { createDecimalSchema } from "../../common/utils/decimal.js";
import { paginationQuerySchema } from "../../common/utils/pagination.js";

export const invoiceStatusEnum = z.enum([
  "DRAFT",
  "ISSUED",
  "PARTIALLY_PAID",
  "PAID",
  "VOID",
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

export const invoiceItemInputSchema = z.object({
  productId: z.string().trim().min(1, "Product ID is required"),
  quantity: z.number().int().min(1, "Quantity must be at least 1").max(100_000),
  unitPrice: moneySchema.optional(),
  gstRate: gstRateSchema.optional(),
});

export const generateInvoiceFromOrderSchema = z.object({
  invoiceNumber: z.string().trim().min(1).max(60).optional(),
  status: z.enum(["DRAFT", "ISSUED"]).default("DRAFT"),
  issueDate: z.coerce.date().optional(),
  dueDate: z.coerce.date().optional(),
  notes: optionalNullableNotes,
});

export const createInvoiceSchema = z
  .object({
    orderId: z.string().trim().min(1).optional(),
    customerId: z.string().trim().min(1).optional(),
    invoiceNumber: z.string().trim().min(1).max(60).optional(),
    status: z.enum(["DRAFT", "ISSUED"]).default("DRAFT"),
    issueDate: z.coerce.date().optional(),
    dueDate: z.coerce.date().optional(),
    discountAmount: moneySchema.optional(),
    notes: optionalNullableNotes,
    items: z.array(invoiceItemInputSchema).min(1).max(100).optional(),
  })
  .refine(
    (data) => {
      if (data.orderId !== undefined) {
        return true;
      }
      return (
        data.customerId !== undefined &&
        data.items !== undefined &&
        data.items.length > 0
      );
    },
    {
      message: "Provide either orderId, or customerId with at least one item",
    },
  );

export const updateInvoiceSchema = z
  .object({
    invoiceNumber: z.string().trim().min(1, "Invoice number cannot be empty").max(60).optional(),
    issueDate: z.coerce.date().nullable().optional(),
    dueDate: z.coerce.date().nullable().optional(),
    discountAmount: moneySchema.optional(),
    notes: optionalNullableNotes,
  })
  .refine(
    (data) =>
      data.invoiceNumber !== undefined ||
      data.issueDate !== undefined ||
      data.dueDate !== undefined ||
      data.discountAmount !== undefined ||
      data.notes !== undefined,
    {
      message: "At least one field must be provided",
    },
  );

export const updateInvoiceStatusSchema = z.object({
  status: invoiceStatusEnum,
  issueDate: z.coerce.date().optional(),
  dueDate: z.coerce.date().optional(),
});

export const listInvoicesQuerySchema = paginationQuerySchema.extend({
  status: invoiceStatusEnum.optional(),
  customerId: z.string().trim().min(1).optional(),
  orderId: z.string().trim().min(1).optional(),
  overdue: z.enum(["true", "false"]).optional(),
  search: z.string().trim().max(100).optional(),
  fromDate: z.coerce.date().optional(),
  toDate: z.coerce.date().optional(),
  sortBy: z
    .enum(["issueDate", "dueDate", "createdAt", "totalAmount", "invoiceNumber"])
    .default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export const listMyInvoicesQuerySchema = paginationQuerySchema.extend({
  status: z.enum(["ISSUED", "PARTIALLY_PAID", "PAID", "VOID"]).optional(),
  overdue: z.enum(["true", "false"]).optional(),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export const orderIdParamSchema = z.object({
  orderId: z.string().trim().min(1, "Order ID is required"),
});
