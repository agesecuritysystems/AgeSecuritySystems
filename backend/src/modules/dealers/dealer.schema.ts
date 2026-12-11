import { z } from "zod";
import { createDecimalSchema } from "../../common/utils/decimal.js";
import { paginationQuerySchema } from "../../common/utils/pagination.js";
import {
  createCustomerSchema,
  createMyCustomerSchema,
  dealerStatusEnum,
} from "../customers/customer.schema.js";

const creditLimitSchema = createDecimalSchema({
  label: "creditLimit",
  min: 0,
  max: 9999999999.99,
});

export const applyDealerSchema = z.object({
  customer: createMyCustomerSchema.optional(),
});

export const createDealerSchema = z
  .object({
    customerId: z.string().trim().min(1).optional(),
    customer: createCustomerSchema.optional(),
    status: dealerStatusEnum.default("PENDING"),
    creditLimit: creditLimitSchema.optional(),
    notes: z
      .string()
      .trim()
      .max(2000)
      .transform((val) => (val === "" ? null : val))
      .nullable()
      .optional(),
  })
  .refine(
    (data) =>
      (data.customerId !== undefined && data.customer === undefined) ||
      (data.customerId === undefined && data.customer !== undefined),
    {
      message: "Provide either customerId or customer details, but not both",
    },
  );

export const updateDealerSchema = z
  .object({
    status: dealerStatusEnum.optional(),
    creditLimit: creditLimitSchema.optional(),
    notes: z
      .string()
      .trim()
      .max(2000)
      .transform((val) => (val === "" ? null : val))
      .nullable()
      .optional(),
  })
  .refine(
    (data) =>
      data.status !== undefined ||
      data.creditLimit !== undefined ||
      data.notes !== undefined,
    {
      message: "At least one field must be provided",
    },
  );

export const listDealersQuerySchema = paginationQuerySchema.extend({
  status: dealerStatusEnum.optional(),
  search: z.string().trim().max(100).optional(),
  sortBy: z
    .enum(["createdAt", "updatedAt", "creditLimit", "status"])
    .default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});
