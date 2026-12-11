import type { RequestHandler } from "express";

import { idParamSchema, validateRequest } from "../../common/utils/validate.js";
import {
  createOrderSchema,
  createMyOrderSchema,
  updateOrderSchema,
  updateOrderStatusSchema,
  staffOrderItemInputSchema,
  updateOrderItemSchema,
  listOrdersQuerySchema,
  listMyOrdersQuerySchema,
  orderIdParamSchema,
  orderItemParamsSchema,
} from "./order.schema.js";

export const validateListOrders: RequestHandler = validateRequest({
  query: listOrdersQuerySchema,
});

export const validateListMyOrders: RequestHandler = validateRequest({
  query: listMyOrdersQuerySchema,
});

export const validateOrderId: RequestHandler = validateRequest({
  params: idParamSchema,
});

export const validateCreateOrder: RequestHandler = validateRequest({
  body: createOrderSchema,
});

export const validateCreateMyOrder: RequestHandler = validateRequest({
  body: createMyOrderSchema,
});

export const validateUpdateOrder: RequestHandler = validateRequest({
  params: idParamSchema,
  body: updateOrderSchema,
});

export const validateUpdateOrderStatus: RequestHandler = validateRequest({
  params: idParamSchema,
  body: updateOrderStatusSchema,
});

export const validateAddOrderItem: RequestHandler = validateRequest({
  params: orderIdParamSchema,
  body: staffOrderItemInputSchema,
});

export const validateUpdateOrderItem: RequestHandler = validateRequest({
  params: orderItemParamsSchema,
  body: updateOrderItemSchema,
});

export const validateOrderItemParams: RequestHandler = validateRequest({
  params: orderItemParamsSchema,
});
