import type { z } from "zod";

import type {
  createMyServiceRequestSchema,
  createServiceRequestSchema,
  updateServiceRequestSchema,
  updateServiceRequestStatusSchema,
  assignServiceRequestSchema,
  listServiceRequestsQuerySchema,
  listMyServiceRequestsQuerySchema,
} from "./service-request.schema.js";

export type CreateMyServiceRequestInput = z.infer<
  typeof createMyServiceRequestSchema
>;
export type CreateServiceRequestInput = z.infer<
  typeof createServiceRequestSchema
>;
export type UpdateServiceRequestInput = z.infer<
  typeof updateServiceRequestSchema
>;
export type UpdateServiceRequestStatusInput = z.infer<
  typeof updateServiceRequestStatusSchema
>;
export type AssignServiceRequestInput = z.infer<
  typeof assignServiceRequestSchema
>;
export type ListServiceRequestsQuery = z.infer<
  typeof listServiceRequestsQuerySchema
>;
export type ListMyServiceRequestsQuery = z.infer<
  typeof listMyServiceRequestsQuerySchema
>;

export interface ServiceRequestActorContext {
  userId: string;
  isStaffOrAdmin: boolean;
}
