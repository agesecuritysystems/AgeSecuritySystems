import { Router } from "express";

import { requireAuth, requireRole } from "../auth/auth.middleware.js";
import {
  validateListOrders,
  validateListMyOrders,
  validateOrderId,
  validateCreateOrder,
  validateCreateMyOrder,
  validateUpdateOrder,
  validateUpdateOrderStatus,
  validateAddOrderItem,
  validateUpdateOrderItem,
  validateOrderItemParams,
} from "./order.validator.js";
import {
  listMyOrders,
  createMyOrder,
  listOrders,
  getOrder,
  createOrder,
  updateOrder,
  updateOrderStatus,
  deleteOrder,
  addOrderItem,
  updateOrderItem,
  removeOrderItem,
} from "./order.controller.js";

const router: Router = Router();

// Customer / dealer self-service orders
router.get("/me", requireAuth, validateListMyOrders, listMyOrders);
router.post("/me", requireAuth, validateCreateMyOrder, createMyOrder);

// Staff & Admin order management
router.get(
  "/",
  requireAuth,
  requireRole("ADMIN", "STAFF"),
  validateListOrders,
  listOrders,
);

router.post(
  "/",
  requireAuth,
  requireRole("ADMIN", "STAFF"),
  validateCreateOrder,
  createOrder,
);

// Single order access (Staff/Admin or owning customer)
router.get("/:id", requireAuth, validateOrderId, getOrder);

router.patch(
  "/:id",
  requireAuth,
  requireRole("ADMIN", "STAFF"),
  validateUpdateOrder,
  updateOrder,
);

router.patch(
  "/:id/status",
  requireAuth,
  validateUpdateOrderStatus,
  updateOrderStatus,
);

router.delete(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  validateOrderId,
  deleteOrder,
);

// Order items (Staff/Admin or owning customer while DRAFT/PENDING)
router.post("/:orderId/items", requireAuth, validateAddOrderItem, addOrderItem);
router.patch(
  "/:orderId/items/:itemId",
  requireAuth,
  validateUpdateOrderItem,
  updateOrderItem,
);
router.delete(
  "/:orderId/items/:itemId",
  requireAuth,
  validateOrderItemParams,
  removeOrderItem,
);

export default router;
