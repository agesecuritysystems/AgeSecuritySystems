import type { z } from "zod";

import type {
  createMyCustomerSchema,
  updateMyCustomerSchema,
  createCustomerSchema,
  updateCustomerSchema,
  listCustomersQuerySchema,
  createCustomerContactSchema,
  updateCustomerContactSchema,
  createAddressSchema,
  updateAddressSchema,
} from "./customer.schema.js";

export type CreateMyCustomerInput = z.infer<typeof createMyCustomerSchema>;
export type UpdateMyCustomerInput = z.infer<typeof updateMyCustomerSchema>;
export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
export type ListCustomersQuery = z.infer<typeof listCustomersQuerySchema>;

export type CreateCustomerContactInput = z.infer<typeof createCustomerContactSchema>;
export type UpdateCustomerContactInput = z.infer<typeof updateCustomerContactSchema>;

export type CreateAddressInput = z.infer<typeof createAddressSchema>;
export type UpdateAddressInput = z.infer<typeof updateAddressSchema>;

export interface CustomerActorContext {
  userId: string;
  isStaffOrAdmin: boolean;
}
