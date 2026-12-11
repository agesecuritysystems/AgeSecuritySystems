import { z } from "zod";
import { createDecimalSchema } from "../../common/utils/decimal.js";
import { paginationQuerySchema } from "../../common/utils/pagination.js";

export const paymentMethodEnum = z.enum([
  "CASH",
  "BANK_TRANSFER",
  "UPI",
  "CARD",
  "CHEQUE",
  "ONLINE",
  "OTHER",
]);

export const paymentStatusEnum = z.enum([
  "PENDING",
  "COMPLETED",
  "FAILED",
  "REFUNDED",
]);

const positiveAmountSchema = createDecimalSchema({
  label: "amount",
  min: 0.01,
  max: 9999999999.99,
});

const optionalNullableText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((val) => (val === "" ? null : val))
    .nullable()
    .optional();

export const paymentAllocationItemSchema = z.object({
  invoiceId: z.string().trim().min(1, "Invoice ID is required"),
  amount: positiveAmountSchema,
});

export const createPaymentSchema = z
  .object({
    customerId: z.string().trim().min(1, "Customer ID is required"),
    amount: positiveAmountSchema,
    method: paymentMethodEnum,
    status: paymentStatusEnum.default("COMPLETED"),
    paymentDate: z.coerce.date().optional(),
    reference: optionalNullableText(150),
    notes: optionalNullableText(2000),
    allocations: z.array(paymentAllocationItemSchema).max(100).optional(),
  })
  .refine(
    (data) => {
      if (data.allocations && data.allocations.length > 0) {
        return data.status === "COMPLETED";
      }
      return true;
    },
    {
      message: "Invoice allocations can only be added when payment status is COMPLETED",
    },
  )
  .refine(
    (data) => {
      if (!data.allocations) {
        return true;
      }
      const ids = data.allocations.map((a) => a.invoiceId);
      return new Set(ids).size === ids.length;
    },
    {
      message: "Duplicate invoiceId entries are not allowed in allocations",
    },
  );

export const updatePaymentSchema = z
  .object({
    amount: positiveAmountSchema.optional(),
    method: paymentMethodEnum.optional(),
    paymentDate: z.coerce.date().optional(),
    reference: optionalNullableText(150),
    notes: optionalNullableText(2000),
  })
  .refine(
    (data) =>
      data.amount !== undefined ||
      data.method !== undefined ||
      data.paymentDate !== undefined ||
      data.reference !== undefined ||
      data.notes !== undefined,
    {
      message: "At least one field must be provided",
    },
  );

export const updatePaymentStatusSchema = z.object({
  status: paymentStatusEnum,
});

export const addPaymentAllocationsSchema = z.object({
  allocations: z
    .array(paymentAllocationItemSchema)
    .min(1, "At least one invoice allocation is required")
    .max(100)
    .refine(
      (items) => new Set(items.map((i) => i.invoiceId)).size === items.length,
      "Duplicate invoiceId entries are not allowed",
    ),
});

export const listPaymentsQuerySchema = paginationQuerySchema.extend({
  customerId: z.string().trim().min(1).optional(),
  method: paymentMethodEnum.optional(),
  status: paymentStatusEnum.optional(),
  search: z.string().trim().max(100).optional(),
  fromDate: z.coerce.date().optional(),
  toDate: z.coerce.date().optional(),
  sortBy: z.enum(["paymentDate", "createdAt", "amount"]).default("paymentDate"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export const listMyPaymentsQuerySchema = paginationQuerySchema.extend({
  method: paymentMethodEnum.optional(),
  status: paymentStatusEnum.optional(),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export const listOutstandingQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
  onlyWithBalance: z.enum(["true", "false"]).default("true"),
});

export const customerIdParamSchema = z.object({
  customerId: z.string().trim().min(1, "Customer ID is required"),
});

export const paymentIdParamSchema = z.object({
  paymentId: z.string().trim().min(1, "Payment ID is required"),
});

export const paymentAllocationParamsSchema = z.object({
  paymentId: z.string().trim().min(1, "Payment ID is required"),
  allocationId: z.string().trim().min(1, "Allocation ID is required"),
});
