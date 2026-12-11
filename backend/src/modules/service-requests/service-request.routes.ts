import { Router } from "express";

import { requireAuth, requireRole } from "../auth/auth.middleware.js";
import {
  validateListServiceRequests,
  validateListMyServiceRequests,
  validateServiceRequestId,
  validateCreateMyServiceRequest,
  validateCreateServiceRequest,
  validateUpdateServiceRequest,
  validateUpdateServiceRequestStatus,
  validateAssignServiceRequest,
} from "./service-request.validator.js";
import {
  listMyServiceRequests,
  createMyServiceRequest,
  listServiceRequests,
  getServiceRequest,
  createServiceRequest,
  updateServiceRequest,
  assignServiceRequest,
  updateServiceRequestStatus,
  deleteServiceRequest,
} from "./service-request.controller.js";

const router: Router = Router();

// Customer / dealer self-service requests
router.get(
  "/me",
  requireAuth,
  validateListMyServiceRequests,
  listMyServiceRequests,
);
router.post(
  "/me",
  requireAuth,
  validateCreateMyServiceRequest,
  createMyServiceRequest,
);

// Staff & Admin service request management
router.get(
  "/",
  requireAuth,
  requireRole("ADMIN", "STAFF"),
  validateListServiceRequests,
  listServiceRequests,
);

router.post(
  "/",
  requireAuth,
  requireRole("ADMIN", "STAFF"),
  validateCreateServiceRequest,
  createServiceRequest,
);

// Single request read/update/status (Staff/Admin or owning customer)
router.get("/:id", requireAuth, validateServiceRequestId, getServiceRequest);

router.patch(
  "/:id",
  requireAuth,
  validateUpdateServiceRequest,
  updateServiceRequest,
);

router.patch(
  "/:id/assign",
  requireAuth,
  requireRole("ADMIN", "STAFF"),
  validateAssignServiceRequest,
  assignServiceRequest,
);

router.patch(
  "/:id/status",
  requireAuth,
  validateUpdateServiceRequestStatus,
  updateServiceRequestStatus,
);

router.delete(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  validateServiceRequestId,
  deleteServiceRequest,
);

export default router;
