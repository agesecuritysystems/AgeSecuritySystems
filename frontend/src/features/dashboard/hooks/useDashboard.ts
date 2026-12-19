// Hook for dashboard state.
// Intentionally does NOT seed any demo/mock data while API integration is pending.
// Call `loadOverview()` / `loadSalesAnalytics()` once ready to connect live endpoints.

import { useCallback, useState } from "react";

import {
  getDashboardOverview,
  getDashboardSalesAnalytics,
} from "../api/dashboard.api";
import type {
  DashboardOverviewData,
  DashboardQueryParams,
  DashboardSalesAnalyticsData,
} from "../types/dashboard.types";

export function useDashboard() {
  const [overview, setOverview] = useState<DashboardOverviewData | null>(null);
  const [salesAnalytics, setSalesAnalytics] =
    useState<DashboardSalesAnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDashboardData = useCallback(async (params?: DashboardQueryParams) => {
    setIsLoading(true);
    setError(null);

    try {
      const [overviewRes, salesRes] = await Promise.all([
        getDashboardOverview(params),
        getDashboardSalesAnalytics(params),
      ]);
      setOverview(overviewRes.data);
      setSalesAnalytics(salesRes.data);
    } catch {
      setOverview(null);
      setSalesAnalytics(null);
      setError(
        "Live dashboard API is not connected or your account does not have access.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    overview,
    salesAnalytics,
    isLoading,
    error,
    loadDashboardData,
  };
}
