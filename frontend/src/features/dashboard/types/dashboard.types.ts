// TypeScript contracts for the Dashboard feature.
// Mirrors the backend dashboard module response shapes — zero demo data.

export type DashboardLayoutRole = "user" | "dealer" | "admin";

export type DashboardSectionKey =
  | "overview"
  | "orders"
  | "invoices"
  | "inventory"
  | "customers"
  | "dealers"
  | "services"
  | "users"
  | "profile";

export interface DashboardDateRange {
  fromDate: string | null;
  toDate: string | null;
}

export interface DashboardStatusSummary {
  count: number;
  totalAmount: string;
}

export interface DashboardRecentOrder {
  id: string;
  orderNumber: string;
  status: string;
  orderDate: string;
  totalAmount: string;
  customer: {
    id: string;
    name: string;
  };
}

export interface DashboardStockAlertItem {
  productId: string;
  quantity: number;
  reorderLevel: number;
  updatedAt: string;
  product: {
    id: string;
    sku: string;
    name: string;
    category: { id: string; name: string } | null;
    brand: { id: string; name: string } | null;
  };
}

export interface DashboardPaymentMethodSummary {
  method: string;
  count: number;
  amount: string;
}

export interface DashboardOverviewData {
  period: DashboardDateRange;
  sales: {
    invoiceCount: number;
    totalSubtotal: string;
    totalDiscountAmount: string;
    totalTaxAmount: string;
    totalSalesAmount: string;
    byStatus: Record<string, DashboardStatusSummary>;
  };
  orders: {
    totalOrders: number;
    activeOrderValue: string;
    byStatus: Record<string, DashboardStatusSummary>;
    recentOrders: DashboardRecentOrder[];
  };
  stockAlerts: {
    totalTrackedProducts: number;
    totalUnitsInStock: number;
    lowStockCount: number;
    outOfStockCount: number;
    alerts: DashboardStockAlertItem[];
  };
  payments: {
    totalCollected: string;
    completedPaymentCount: number;
    pendingPaymentsAmount: string;
    pendingPaymentsCount: number;
    totalInvoiceBalanceDue: string;
    netCustomerOutstanding: string;
    overdueInvoicesCount: number;
    overdueAmount: string;
    byMethod: DashboardPaymentMethodSummary[];
  };
  businessStats: {
    customers: {
      total: number;
      individual: number;
      business: number;
    };
    dealers: {
      total: number;
      pending: number;
      active: number;
      suspended: number;
    };
    products: {
      total: number;
      active: number;
      inactive: number;
      discontinued: number;
    };
    serviceRequests: {
      total: number;
      open: number;
      acknowledged: number;
      scheduled: number;
      inProgress: number;
      waitingForParts: number;
      completed: number;
      cancelled: number;
      openUrgentCount: number;
    };
  };
}

export interface DashboardSalesTrendPoint {
  month: string;
  invoiceCount: number;
  totalSales: string;
  totalTax: string;
}

export interface DashboardTopProduct {
  productId: string;
  productName: string;
  sku: string;
  quantitySold: number;
  revenue: string;
}

export interface DashboardSalesAnalyticsData {
  period: DashboardDateRange;
  summary: {
    invoiceCount: number;
    totalSubtotal: string;
    totalDiscountAmount: string;
    totalTaxAmount: string;
    totalSalesAmount: string;
  };
  topProducts: DashboardTopProduct[];
  monthlyTrend: DashboardSalesTrendPoint[];
}

export interface DashboardQueryParams {
  fromDate?: string;
  toDate?: string;
  limit?: number;
}
