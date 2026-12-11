import { Router } from "express";

import { requireAuth, requireRole } from "../auth/auth.middleware.js";
import {
  validateListInvoices,
  validateListMyInvoices,
  validateInvoiceId,
  validateGenerateInvoiceFromOrder,
  validateCreateInvoice,
  validateUpdateInvoice,
  validateUpdateInvoiceStatus,
} from "./invoice.validator.js";
import {
  listMyInvoices,
  listInvoices,
  getInvoice,
  generateInvoiceFromOrder,
  createInvoice,
  updateInvoice,
  updateInvoiceStatus,
  deleteInvoice,
} from "./invoice.controller.js";

const router: Router = Router();

// Customer / dealer self-service invoice view
router.get("/me", requireAuth, validateListMyInvoices, listMyInvoices);

// Staff & Admin invoice management
router.get(
  "/",
  requireAuth,
  requireRole("ADMIN", "STAFF"),
  validateListInvoices,
  listInvoices,
);

router.post(
  "/from-order/:orderId",
  requireAuth,
  requireRole("ADMIN", "STAFF"),
  validateGenerateInvoiceFromOrder,
  generateInvoiceFromOrder,
);

router.post(
  "/",
  requireAuth,
  requireRole("ADMIN", "STAFF"),
  validateCreateInvoice,
  createInvoice,
);

// Single invoice read (Staff/Admin or owning customer)
router.get("/:id", requireAuth, validateInvoiceId, getInvoice);

router.patch(
  "/:id",
  requireAuth,
  requireRole("ADMIN", "STAFF"),
  validateUpdateInvoice,
  updateInvoice,
);

router.patch(
  "/:id/status",
  requireAuth,
  requireRole("ADMIN", "STAFF"),
  validateUpdateInvoiceStatus,
  updateInvoiceStatus,
);

router.delete(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  validateInvoiceId,
  deleteInvoice,
);

export default router;
