import { ApiClientError, emitError, extractErrorDetails } from "../lib/errors";

export const API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim().replace(/\/+$/, "") ?? "";

export { ApiClientError };

export interface ApiPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccessResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  pagination?: ApiPagination;
}

export interface ApiRequestOptions extends RequestInit {
  silentErrorPopup?: boolean;
}

function shouldAutoPopup(method: string, status: number, silent?: boolean): boolean {
  if (silent) return false;
  const upperMethod = method.toUpperCase();
  if (upperMethod !== "GET" && upperMethod !== "HEAD") {
    return true;
  }
  return status === 0 || status === 403 || status === 429 || status >= 500;
}

export async function apiRequest<T>(
  path: string,
  options?: ApiRequestOptions,
): Promise<T> {
  const { silentErrorPopup, ...init } = options ?? {};
  const method = init.method ?? "GET";

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...init,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(init.headers ?? {}),
      },
    });
  } catch {
    const networkErr = new ApiClientError(
      0,
      "Unable to reach the server. Check your connection or ensure the backend is running.",
      "NETWORK_ERROR",
    );
    if (shouldAutoPopup(method, 0, silentErrorPopup)) {
      emitError(networkErr);
    }
    throw networkErr;
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  let json: Record<string, unknown> | null = null;
  if (text) {
    try {
      json = JSON.parse(text) as Record<string, unknown>;
    } catch {
      const parseErr = new ApiClientError(
        res.status,
        res.statusText || "Unexpected server response",
      );
      if (shouldAutoPopup(method, res.status, silentErrorPopup)) {
        emitError(parseErr);
      }
      throw parseErr;
    }
  }

  if (!res.ok) {
    const message =
      (json && typeof json.message === "string" && json.message) ||
      res.statusText ||
      "Request failed";
    const code = json && typeof json.code === "string" ? json.code : undefined;
    const details = json ? extractErrorDetails(json.errors) : undefined;
    const apiErr = new ApiClientError(res.status, message, code, details);
    if (shouldAutoPopup(method, res.status, silentErrorPopup)) {
      emitError(apiErr);
    }
    throw apiErr;
  }

  return json as T;
}

export async function apiGet<T>(
  path: string,
  options?: { silentErrorPopup?: boolean },
): Promise<T> {
  const res = await apiRequest<ApiSuccessResponse<T>>(path, {
    method: "GET",
    silentErrorPopup: options?.silentErrorPopup,
  });
  return res.data;
}

export async function apiPost<T, B = unknown>(
  path: string,
  body: B,
  options?: { silentErrorPopup?: boolean },
): Promise<T> {
  const res = await apiRequest<ApiSuccessResponse<T>>(path, {
    method: "POST",
    body: JSON.stringify(body),
    silentErrorPopup: options?.silentErrorPopup,
  });
  return res.data;
}

export async function apiPatch<T, B = unknown>(
  path: string,
  body: B,
  options?: { silentErrorPopup?: boolean },
): Promise<T> {
  const res = await apiRequest<ApiSuccessResponse<T>>(path, {
    method: "PATCH",
    body: JSON.stringify(body),
    silentErrorPopup: options?.silentErrorPopup,
  });
  return res.data;
}

export async function apiPaginatedGet<T>(
  path: string,
  options?: { silentErrorPopup?: boolean },
): Promise<{
  items: T[];
  total: number;
  pagination?: ApiPagination;
}> {
  const res = await apiRequest<ApiSuccessResponse<T[]>>(path, {
    method: "GET",
    silentErrorPopup: options?.silentErrorPopup,
  });
  const items = Array.isArray(res.data) ? res.data : [];
  return {
    items,
    total: res.pagination?.total ?? items.length,
    pagination: res.pagination,
  };
}
