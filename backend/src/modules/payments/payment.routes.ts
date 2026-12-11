import { Router } from "express";

import { requireAuth, requireRole } from "../auth/auth.middleware.js";
import {
  validateListPayments,
  validateListMyPayments,
  validateListOutstanding,
  validateCustomerOutstandingParam,
  validatePaymentId,
  validateCreatePayment,
  validateUpdatePayment,
  validateUpdatePaymentStatus,
  validateAddPaymentAllocations,
  validatePaymentAllocationParams,
} from "./payment.validator.js";
import {
  listMyPayments,
  getMyOutstandingSummary,
  listOutstandingCustomers,
  getCustomerOutstandingSummary,
  listPayments,
  getPayment,
  createPayment,
  updatePayment,
  updatePaymentStatus,
  addPaymentAllocations,
  removePaymentAllocation,
  deletePayment,
} from "./payment.controller.js";

const router: Router = Router();

// Self-service customer/dealer payment history & outstanding balance
router.get("/me", requireAuth, validateListMyPayments, listMyPayments);
router.get("/me/outstanding", requireAuth, getMyOutstandingSummary);

// Outstanding balance reporting
router.get(
  "/outstanding",
  requireAuth,
  requireRole("ADMIN", "STAFF"),
  validateListOutstanding,
  listOutstandingCustomers,
);

router.get(
  "/customers/:customerId/outstanding",
  requireAuth,
  validateCustomerOutstandingParam,
  getCustomerOutstandingSummary,
);

// Staff & Admin payment management
router.get(
  "/",
  requireAuth,
  requireRole("ADMIN", "STAFF"),
  validateListPayments,
  listPayments,
);

router.post(
  "/",
  requireAuth,
  requireRole("ADMIN", "STAFF"),
  validateCreatePayment,
  createPayment,
);

// Single payment read (Staff/Admin or owning customer)
router.get("/:id", requireAuth, validatePaymentId, getPayment);

router.patch(
  "/:id",
  requireAuth,
  requireRole("ADMIN", "STAFF"),
  validateUpdatePayment,
  updatePayment,
);

router.patch(
  "/:id/status",
  requireAuth,
  requireRole("ADMIN", "STAFF"),
  validateUpdatePaymentStatus,
  updatePaymentStatus,
);

router.post(
  "/:paymentId/allocations",
  requireAuth,
  requireRole("ADMIN", "STAFF"),
  validateAddPaymentAllocations,
  addPaymentAllocations,
);

router.delete(
  "/:paymentId/allocations/:allocationId",
  requireAuth,
  requireRole("ADMIN", "STAFF"),
  validatePaymentAllocationParams,
  removePaymentAllocation,
);

router.delete(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  validatePaymentId,
  deletePayment,
);

export default router;
