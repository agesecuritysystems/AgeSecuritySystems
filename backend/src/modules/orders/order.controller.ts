import type { RequestHandler, Response } from "express";

import { getValidatedParams, getValidatedQuery } from "../../common/utils/validate.js";
import { hasAnyRole } from "../auth/auth.middleware.js";
import type { AuthSession } from "../auth/auth.types.js";
import * as orderService from "./order.service.js";
import type {
  CreateOrderInput,
  CreateMyOrderInput,
  UpdateOrderInput,
  UpdateOrderStatusInput,
  AddOrderItemInput,
  UpdateOrderItemInput,
  ListOrdersQuery,
  ListMyOrdersQuery,
  OrderActorContext,
} from "./order.types.js";

const buildActorContext = async (res: Response): Promise<OrderActorContext> => {
  const session = res.locals.auth as AuthSession;
  const isStaffOrAdmin = await hasAnyRole(session.user.id, ["ADMIN", "STAFF"]);
  return {
    userId: session.user.id,
    isStaffOrAdmin,
  };
};

// ==========================================
// SELF-SERVICE (/me)
// ==========================================

export const listMyOrders: RequestHandler = async (_req, res) => {
  const session = res.locals.auth as AuthSession;
  const query = getValidatedQuery<ListMyOrdersQuery>(res);
  const result = await orderService.listMyOrders(session.user.id, query);

  res.status(200).json({
    success: true,
    message: "Orders retrieved successfully",
    data: result.items,
    pagination: result.pagination,
  });
};

export const createMyOrder: RequestHandler = async (req, res) => {
  const session = res.locals.auth as AuthSession;
  const body = req.body as CreateMyOrderInput;
  const order = await orderService.createMyOrder(session.user.id, body);

  res.status(201).json({
    success: true,
    message: "Order created successfully",
    data: order,
  });
};

// ==========================================
// SALES ORDERS
// ==========================================

export const listOrders: RequestHandler = async (_req, res) => {
  const query = getValidatedQuery<ListOrdersQuery>(res);
  const result = await orderService.listOrders(query);

  res.status(200).json({
    success: true,
    message: "Sales orders retrieved successfully",
    data: result.items,
    pagination: result.pagination,
  });
};

export const getOrder: RequestHandler = async (_req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  const actor = await buildActorContext(res);
  const order = await orderService.getOrderById(id, actor);

  res.status(200).json({
    success: true,
    message: "Sales order retrieved successfully",
    data: order,
  });
};

export const createOrder: RequestHandler = async (req, res) => {
  const session = res.locals.auth as AuthSession;
  const body = req.body as CreateOrderInput;
  const order = await orderService.createOrder(body, session.user.id);

  res.status(201).json({
    success: true,
    message: "Sales order created successfully",
    data: order,
  });
};

export const updateOrder: RequestHandler = async (req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  const body = req.body as UpdateOrderInput;
  const order = await orderService.updateOrder(id, body);

  res.status(200).json({
    success: true,
    message: "Sales order updated successfully",
    data: order,
  });
};

export const updateOrderStatus: RequestHandler = async (req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  const body = req.body as UpdateOrderStatusInput;
  const actor = await buildActorContext(res);
  const order = await orderService.updateOrderStatus(id, body, actor);

  res.status(200).json({
    success: true,
    message: "Sales order status updated successfully",
    data: order,
  });
};

export const deleteOrder: RequestHandler = async (_req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  await orderService.deleteOrder(id);

  res.status(200).json({
    success: true,
    message: "Sales order deleted successfully",
  });
};

// ==========================================
// ORDER ITEMS
// ==========================================

export const addOrderItem: RequestHandler = async (req, res) => {
  const { orderId } = getValidatedParams<{ orderId: string }>(res);
  const body = req.body as AddOrderItemInput;
  const actor = await buildActorContext(res);
  const order = await orderService.addOrderItem(orderId, body, actor);

  res.status(201).json({
    success: true,
    message: "Product added to sales order successfully",
    data: order,
  });
};

export const updateOrderItem: RequestHandler = async (req, res) => {
  const { orderId, itemId } = getValidatedParams<{
    orderId: string;
    itemId: string;
  }>(res);
  const body = req.body as UpdateOrderItemInput;
  const actor = await buildActorContext(res);
  const order = await orderService.updateOrderItem(orderId, itemId, body, actor);

  res.status(200).json({
    success: true,
    message: "Order item updated successfully",
    data: order,
  });
};

export const removeOrderItem: RequestHandler = async (_req, res) => {
  const { orderId, itemId } = getValidatedParams<{
    orderId: string;
    itemId: string;
  }>(res);
  const actor = await buildActorContext(res);
  const order = await orderService.removeOrderItem(orderId, itemId, actor);

  res.status(200).json({
    success: true,
    message: "Order item removed successfully",
    data: order,
  });
};
