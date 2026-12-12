import {
  signInWithEmail as authSignInWithEmail,
  signUpWithEmail as authSignUpWithEmail,
  signOutUser,
} from "../api/auth.api";
import {
  ApiClientError,
  apiGet,
  apiPaginatedGet,
  apiPatch,
  apiPost,
} from "../api/client";
import { fetchCurrentUser } from "../api/user.api";
import type {
  AdminDashboardOverview,
  AdminOutstandingReport,
  AdminSalesAnalytics,
  CustomerProfile,
  DealerRecord,
  DealerStatus,
  OutstandingSummary,
  PaymentRecord,
  Priority,
  ProductItem,
  SalesInvoice,
  SalesOrder,
  ServiceRequest,
  ServiceRequestType,
} from "../types/dashboard";

export { ApiClientError, fetchCurrentUser };

export function signInWithEmail(email: string, password: string): Promise<void> {
  return authSignInWithEmail({ email, password });
}

export function signUpWithEmail(name: string, email: string, password: string): Promise<void> {
  return authSignUpWithEmail({ name, email, password });
}

export function signOut(): Promise<void> {
  return signOutUser();
}

export function fetchMyCustomerProfile(): Promise<CustomerProfile> {
  return apiGet<CustomerProfile>("/api/v1/customers/me");
}

export function fetchMyDealerProfile(): Promise<DealerRecord> {
  return apiGet<DealerRecord>("/api/v1/dealers/me");
}

export function applyForDealer(payload: {
  customer?: {
    type: "INDIVIDUAL" | "BUSINESS";
    name: string;
    phone?: string;
    email?: string;
    gstin?: string;
  };
}): Promise<DealerRecord> {
  return apiPost<DealerRecord>("/api/v1/dealers/apply", payload);
}

export function fetchMyOrders(): Promise<{ items: SalesOrder[]; total: number }> {
  return apiPaginatedGet<SalesOrder>("/api/v1/orders/me?limit=25");
}

export function createMyOrder(payload: {
  status?: "DRAFT" | "PENDING";
  notes?: string | null;
  items: Array<{ productId: string; quantity: number }>;
}): Promise<SalesOrder> {
  return apiPost<SalesOrder>("/api/v1/orders/me", payload);
}

export function fetchMyInvoices(): Promise<{ items: SalesInvoice[]; total: number }> {
  return apiPaginatedGet<SalesInvoice>("/api/v1/invoices/me?limit=25");
}

export function fetchMyPayments(): Promise<{ items: PaymentRecord[]; total: number }> {
  return apiPaginatedGet<PaymentRecord>("/api/v1/payments/me?limit=25");
}

export function fetchMyOutstanding(): Promise<OutstandingSummary> {
  return apiGet<OutstandingSummary>("/api/v1/payments/me/outstanding");
}

export function fetchMyServiceRequests(): Promise<{ items: ServiceRequest[]; total: number }> {
  return apiPaginatedGet<ServiceRequest>("/api/v1/service-requests/me?limit=25");
}

export function createMyServiceRequest(payload: {
  type: ServiceRequestType;
  priority: Priority;
  title: string;
  description?: string | null;
  addressId?: string | null;
}): Promise<ServiceRequest> {
  return apiPost<ServiceRequest>("/api/v1/service-requests/me", payload);
}

export function fetchProducts(): Promise<{ items: ProductItem[]; total: number }> {
  return apiPaginatedGet<ProductItem>("/api/v1/products?limit=20&status=ACTIVE");
}

// ── Admin / Staff Endpoints ──

export function fetchAdminOverview(params?: {
  fromDate?: string;
  toDate?: string;
}): Promise<AdminDashboardOverview> {
  const qs = new URLSearchParams({ limit: "8" });
  if (params?.fromDate) qs.set("fromDate", params.fromDate);
  if (params?.toDate) qs.set("toDate", params.toDate);
  return apiGet<AdminDashboardOverview>(`/api/v1/dashboard/overview?${qs.toString()}`);
}

export function fetchAdminSales(params?: {
  fromDate?: string;
  toDate?: string;
}): Promise<AdminSalesAnalytics> {
  const qs = new URLSearchParams({ limit: "6" });
  if (params?.fromDate) qs.set("fromDate", params.fromDate);
  if (params?.toDate) qs.set("toDate", params.toDate);
  return apiGet<AdminSalesAnalytics>(`/api/v1/dashboard/sales?${qs.toString()}`);
}

export function fetchAdminStockAlerts(): Promise<{
  items: Array<{
    id: string;
    productId: string;
    quantity: number;
    reorderLevel: number;
    updatedAt: string;
    product: {
      id: string;
      sku: string;
      name: string;
      sellingPrice: string;
      category: { id: string; name: string } | null;
      brand: { id: string; name: string } | null;
    };
  }>;
}> {
  return apiGet("/api/v1/dashboard/stock-alerts?limit=20");
}

export function fetchAdminOutstanding(): Promise<AdminOutstandingReport> {
  return apiGet<AdminOutstandingReport>("/api/v1/dashboard/outstanding?limit=15");
}

export function fetchAdminDealers(): Promise<{ items: DealerRecord[]; total: number }> {
  return apiPaginatedGet<DealerRecord>("/api/v1/dealers?limit=25");
}

export function updateDealerStatus(
  dealerId: string,
  payload: { status: DealerStatus; creditLimit?: string },
): Promise<DealerRecord> {
  return apiPatch<DealerRecord>(`/api/v1/dealers/${dealerId}`, payload);
}

export function fetchAdminOrders(): Promise<{ items: SalesOrder[]; total: number }> {
  return apiPaginatedGet<SalesOrder>("/api/v1/orders?limit=20");
}

export function fetchAdminServiceRequests(): Promise<{
  items: ServiceRequest[];
  total: number;
}> {
  return apiPaginatedGet<ServiceRequest>("/api/v1/service-requests?limit=20");
}
