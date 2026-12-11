import { Router } from "express";

import { requireAuth, requireRole } from "../auth/auth.middleware.js";
import {
  validateDashboardRange,
  validateDashboardStockAlerts,
  validateDashboardOutstanding,
} from "./dashboard.validator.js";
import {
  getDashboardOverview,
  getSalesAnalytics,
  getStockAlerts,
  getOutstandingReport,
} from "./dashboard.controller.js";

const router: Router = Router();

// All dashboard / analytics endpoints are restricted to Admin and Staff
router.use(requireAuth, requireRole("ADMIN", "STAFF"));

router.get("/overview", validateDashboardRange, getDashboardOverview);
router.get("/sales", validateDashboardRange, getSalesAnalytics);
router.get("/stock-alerts", validateDashboardStockAlerts, getStockAlerts);
router.get("/outstanding", validateDashboardOutstanding, getOutstandingReport);

export default router;
