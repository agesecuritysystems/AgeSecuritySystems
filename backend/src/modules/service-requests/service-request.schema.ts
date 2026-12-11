import { z } from "zod";
import { paginationQuerySchema } from "../../common/utils/pagination.js";

export const serviceRequestTypeEnum = z.enum([
  "INSTALLATION",
  "REPAIR",
  "MAINTENANCE",
  "INSPECTION",
  "OTHER",
]);

export const priorityEnum = z.enum(["LOW", "NORMAL", "HIGH", "URGENT"]);

export const serviceRequestStatusEnum = z.enum([
  "OPEN",
  "ACKNOWLEDGED",
  "SCHEDULED",
  "IN_PROGRESS",
  "WAITING_FOR_PARTS",
  "COMPLETED",
  "CANCELLED",
]);

const optionalNullableString = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((val) => (val === "" ? null : val))
    .nullable()
    .optional();

export const createMyServiceRequestSchema = z.object({
  addressId: z.string().trim().min(1).nullable().optional(),
  type: serviceRequestTypeEnum,
  priority: priorityEnum.default("NORMAL"),
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(200),
  description: optionalNullableString(3000),
  scheduledAt: z.coerce.date().nullable().optional(),
});

export const createServiceRequestSchema = createMyServiceRequestSchema.extend({
  customerId: z.string().trim().min(1, "Customer ID is required"),
  requestNumber: z.string().trim().min(1).max(60).optional(),
  status: z.enum(["OPEN", "ACKNOWLEDGED", "SCHEDULED"]).default("OPEN"),
  assignedToId: z.string().trim().min(1).nullable().optional(),
});

export const updateServiceRequestSchema = z
  .object({
    addressId: z.string().trim().min(1).nullable().optional(),
    type: serviceRequestTypeEnum.optional(),
    priority: priorityEnum.optional(),
    title: z.string().trim().min(3, "Title must be at least 3 characters").max(200).optional(),
    description: optionalNullableString(3000),
    scheduledAt: z.coerce.date().nullable().optional(),
    assignedToId: z.string().trim().min(1).nullable().optional(),
  })
  .refine(
    (data) =>
      data.addressId !== undefined ||
      data.type !== undefined ||
      data.priority !== undefined ||
      data.title !== undefined ||
      data.description !== undefined ||
      data.scheduledAt !== undefined ||
      data.assignedToId !== undefined,
    {
      message: "At least one field must be provided",
    },
  );

export const updateServiceRequestStatusSchema = z.object({
  status: serviceRequestStatusEnum,
  scheduledAt: z.coerce.date().optional(),
  completedAt: z.coerce.date().optional(),
});

export const assignServiceRequestSchema = z.object({
  assignedToId: z.string().trim().min(1).nullable(),
  scheduledAt: z.coerce.date().nullable().optional(),
});

export const listServiceRequestsQuerySchema = paginationQuerySchema.extend({
  status: serviceRequestStatusEnum.optional(),
  type: serviceRequestTypeEnum.optional(),
  priority: priorityEnum.optional(),
  customerId: z.string().trim().min(1).optional(),
  assignedToId: z.string().trim().min(1).optional(),
  unassigned: z.enum(["true", "false"]).optional(),
  search: z.string().trim().max(100).optional(),
  fromDate: z.coerce.date().optional(),
  toDate: z.coerce.date().optional(),
  sortBy: z
    .enum(["createdAt", "scheduledAt", "priority", "status"])
    .default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export const listMyServiceRequestsQuerySchema = paginationQuerySchema.extend({
  status: serviceRequestStatusEnum.optional(),
  type: serviceRequestTypeEnum.optional(),
  priority: priorityEnum.optional(),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});
