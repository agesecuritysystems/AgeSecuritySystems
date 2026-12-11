import type { z } from "zod";

import type {
  createPaymentSchema,
  updatePaymentSchema,
  updatePaymentStatusSchema,
  addPaymentAllocationsSchema,
  listPaymentsQuerySchema,
  listMyPaymentsQuerySchema,
  listOutstandingQuerySchema,
  paymentAllocationItemSchema,
} from "./payment.schema.js";

export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;
export type UpdatePaymentInput = z.infer<typeof updatePaymentSchema>;
export type UpdatePaymentStatusInput = z.infer<typeof updatePaymentStatusSchema>;
export type AddPaymentAllocationsInput = z.infer<typeof addPaymentAllocationsSchema>;
export type PaymentAllocationItemInput = z.infer<typeof paymentAllocationItemSchema>;
export type ListPaymentsQuery = z.infer<typeof listPaymentsQuerySchema>;
export type ListMyPaymentsQuery = z.infer<typeof listMyPaymentsQuerySchema>;
export type ListOutstandingQuery = z.infer<typeof listOutstandingQuerySchema>;

export interface PaymentActorContext {
  userId: string;
  isAdmin: boolean;
  isStaffOrAdmin: boolean;
}
