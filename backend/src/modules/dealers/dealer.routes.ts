import { Router } from "express";

import { requireAuth, requireRole } from "../auth/auth.middleware.js";
import {
  validateListDealers,
  validateDealerId,
  validateApplyDealer,
  validateCreateDealer,
  validateUpdateDealer,
} from "./dealer.validator.js";
import {
  getMyDealerProfile,
  applyForDealer,
  listDealers,
  getDealer,
  createDealer,
  updateDealer,
  deleteDealer,
} from "./dealer.controller.js";

const router: Router = Router();

// Self-service dealer endpoints
router.get("/me", requireAuth, getMyDealerProfile);
router.post("/apply", requireAuth, validateApplyDealer, applyForDealer);

// Staff & Admin dealer reads
router.get(
  "/",
  requireAuth,
  requireRole("ADMIN", "STAFF"),
  validateListDealers,
  listDealers,
);

// Single dealer read (Staff/Admin or owning user)
router.get("/:id", requireAuth, validateDealerId, getDealer);

// Admin-only dealer management
router.post(
  "/",
  requireAuth,
  requireRole("ADMIN"),
  validateCreateDealer,
  createDealer,
);

router.patch(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  validateUpdateDealer,
  updateDealer,
);

router.delete(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  validateDealerId,
  deleteDealer,
);

export default router;
