import type {
  AdminDashboardOverview,
  AdminOutstandingReport,
  AdminSalesAnalytics,
  CurrentUserProfile,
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

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "";

interface ApiSuccessResponse<T> {
  success: boolean;
  message: string;
  data: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export class ApiClientError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  let json: Record<string, unknown> | null = null;
  if (text) {
    try {
      json = JSON.parse(text) as Record<string, unknown>;
    } catch {
      throw new ApiClientError(res.status, res.statusText || "Unexpected server response");
    }
  }

  if (!res.ok) {
    const message =
      (json && typeof json.message === "string" && json.message) ||
      res.statusText ||
      "Request failed";
    throw new ApiClientError(res.status, message);
  }

  return json as T;
}

async function apiGet<T>(path: string): Promise<T> {
  const res = await request<ApiSuccessResponse<T>>(path, { method: "GET" });
  return res.data;
}

async function apiPaginatedGet<T>(path: string): Promise<{
  items: T[];
  total: number;
}> {
  const res = await request<ApiSuccessResponse<T[]>>(path, { method: "GET" });
  return {
    items: Array.isArray(res.data) ? res.data : [],
    total: res.pagination?.total ?? (Array.isArray(res.data) ? res.data.length : 0),
  };
}

export async function signInWithEmail(email: string, password: string): Promise<void> {
  await request<unknown>("/api/auth/sign-in/email", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function signUpWithEmail(
  name: string,
  email: string,
  password: string,
): Promise<void> {
  await request<unknown>("/api/auth/sign-up/email", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
}

export async function signOut(): Promise<void> {
  await request<unknown>("/api/auth/sign-out", {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export function fetchCurrentUser(): Promise<CurrentUserProfile> {
  return apiGet<CurrentUserProfile>("/api/v1/users/me");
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
  return request<ApiSuccessResponse<DealerRecord>>("/api/v1/dealers/apply", {
    method: "POST",
    body: JSON.stringify(payload),
  }).then((r) => r.data);
}

export function fetchMyOrders(): Promise<{ items: SalesOrder[]; total: number }> {
  return apiPaginatedGet<SalesOrder>("/api/v1/orders/me?limit=25");
}

export function createMyOrder(payload: {
  status?: "DRAFT" | "PENDING";
  notes?: string | null;
  items: Array<{ productId: string; quantity: number }>;
}): Promise<SalesOrder> {
  return request<ApiSuccessResponse<SalesOrder>>("/api/v1/orders/me", {
    method: "POST",
    body: JSON.stringify(payload),
  }).then((r) => r.data);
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
  return request<ApiSuccessResponse<ServiceRequest>>("/api/v1/service-requests/me", {
    method: "POST",
    body: JSON.stringify(payload),
  }).then((r) => r.data);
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
  return request<ApiSuccessResponse<DealerRecord>>(`/api/v1/dealers/${dealerId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  }).then((r) => r.data);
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
