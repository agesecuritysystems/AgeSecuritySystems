import type { RequestHandler } from "express";

import { validateRequest } from "../../common/utils/validate.js";
import {
  dashboardRangeQuerySchema,
  dashboardStockAlertsQuerySchema,
  dashboardOutstandingQuerySchema,
} from "./dashboard.schema.js";

export const validateDashboardRange: RequestHandler = validateRequest({
  query: dashboardRangeQuerySchema,
});

export const validateDashboardStockAlerts: RequestHandler = validateRequest({
  query: dashboardStockAlertsQuerySchema,
});

export const validateDashboardOutstanding: RequestHandler = validateRequest({
  query: dashboardOutstandingQuerySchema,
});
