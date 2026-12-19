// Typed API layer for the Dashboard feature.
// Connects to the live backend endpoints when wired — no demo or mock data.

import { apiClient } from "../../../lib/api-client";
import type { ApiSuccessResponse } from "../../user/types/user.types";
import type {
  DashboardOverviewData,
  DashboardQueryParams,
  DashboardSalesAnalyticsData,
} from "../types/dashboard.types";

export const getDashboardOverview = async (
  params?: DashboardQueryParams,
): Promise<ApiSuccessResponse<DashboardOverviewData>> => {
  const response = await apiClient.get<
    ApiSuccessResponse<DashboardOverviewData>
  >("/dashboard/overview", { params });
  return response.data;
};

export const getDashboardSalesAnalytics = async (
  params?: DashboardQueryParams,
): Promise<ApiSuccessResponse<DashboardSalesAnalyticsData>> => {
  const response = await apiClient.get<
    ApiSuccessResponse<DashboardSalesAnalyticsData>
  >("/dashboard/sales", { params });
  return response.data;
};
