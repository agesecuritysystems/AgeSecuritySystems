import type { z } from "zod";

import type {
  dashboardRangeQuerySchema,
  dashboardStockAlertsQuerySchema,
  dashboardOutstandingQuerySchema,
} from "./dashboard.schema.js";

export type DashboardRangeQuery = z.infer<typeof dashboardRangeQuerySchema>;
export type DashboardStockAlertsQuery = z.infer<
  typeof dashboardStockAlertsQuerySchema
>;
export type DashboardOutstandingQuery = z.infer<
  typeof dashboardOutstandingQuerySchema
>;
