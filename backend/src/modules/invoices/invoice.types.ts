import type { z } from "zod";

import type {
  generateInvoiceFromOrderSchema,
  createInvoiceSchema,
  updateInvoiceSchema,
  updateInvoiceStatusSchema,
  listInvoicesQuerySchema,
  listMyInvoicesQuerySchema,
} from "./invoice.schema.js";

export type GenerateInvoiceFromOrderInput = z.infer<
  typeof generateInvoiceFromOrderSchema
>;
export type CreateInvoiceInput = z.infer<typeof createInvoiceSchema>;
export type UpdateInvoiceInput = z.infer<typeof updateInvoiceSchema>;
export type UpdateInvoiceStatusInput = z.infer<typeof updateInvoiceStatusSchema>;
export type ListInvoicesQuery = z.infer<typeof listInvoicesQuerySchema>;
export type ListMyInvoicesQuery = z.infer<typeof listMyInvoicesQuerySchema>;

export interface InvoiceActorContext {
  userId: string;
  isStaffOrAdmin: boolean;
  isAdmin: boolean;
}
