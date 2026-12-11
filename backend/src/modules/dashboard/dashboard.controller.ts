import type { RequestHandler } from "express";

import { getValidatedQuery } from "../../common/utils/validate.js";
import * as dashboardService from "./dashboard.service.js";
import type {
  DashboardRangeQuery,
  DashboardStockAlertsQuery,
  DashboardOutstandingQuery,
} from "./dashboard.types.js";

export const getDashboardOverview: RequestHandler = async (_req, res) => {
  const query = getValidatedQuery<DashboardRangeQuery>(res);
  const overview = await dashboardService.getDashboardOverview(query);

  res.status(200).json({
    success: true,
    message: "Dashboard overview retrieved successfully",
    data: overview,
  });
};

export const getSalesAnalytics: RequestHandler = async (_req, res) => {
  const query = getValidatedQuery<DashboardRangeQuery>(res);
  const analytics = await dashboardService.getSalesAnalytics(query);

  res.status(200).json({
    success: true,
    message: "Sales analytics retrieved successfully",
    data: analytics,
  });
};

export const getStockAlerts: RequestHandler = async (_req, res) => {
  const query = getValidatedQuery<DashboardStockAlertsQuery>(res);
  const result = await dashboardService.getStockAlerts(query);

  res.status(200).json({
    success: true,
    message: "Stock alerts retrieved successfully",
    data: result.items,
    pagination: result.pagination,
  });
};

export const getOutstandingReport: RequestHandler = async (_req, res) => {
  const query = getValidatedQuery<DashboardOutstandingQuery>(res);
  const result = await dashboardService.getOutstandingReport(query);

  res.status(200).json({
    success: true,
    message: "Outstanding report retrieved successfully",
    data: {
      customers: result.customers,
      overdueInvoices: result.overdueInvoices,
    },
    pagination: result.pagination,
  });
};
