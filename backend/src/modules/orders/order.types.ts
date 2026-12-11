import type { z } from "zod";

import type {
  createOrderSchema,
  createMyOrderSchema,
  updateOrderSchema,
  updateOrderStatusSchema,
  staffOrderItemInputSchema,
  updateOrderItemSchema,
  listOrdersQuerySchema,
  listMyOrdersQuerySchema,
} from "./order.schema.js";

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type CreateMyOrderInput = z.infer<typeof createMyOrderSchema>;
export type UpdateOrderInput = z.infer<typeof updateOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
export type AddOrderItemInput = z.infer<typeof staffOrderItemInputSchema>;
export type UpdateOrderItemInput = z.infer<typeof updateOrderItemSchema>;
export type ListOrdersQuery = z.infer<typeof listOrdersQuerySchema>;
export type ListMyOrdersQuery = z.infer<typeof listMyOrdersQuerySchema>;

export interface OrderActorContext {
  userId: string;
  isStaffOrAdmin: boolean;
}
