import { ROUTES } from "../routes/paths";

export type AppErrorCode =
  | "NETWORK_ERROR"
  | "TIMEOUT_ERROR"
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "SERVER_ERROR"
  | "UNKNOWN_ERROR";

export type ErrorSeverity = "error" | "warning";

export interface AppErrorDescriptor {
  id: string;
  code: AppErrorCode;
  title: string;
  message: string;
  severity: ErrorSeverity;
  status?: number;
  rawCode?: string;
  details?: string[];
  actionLabel?: string;
  actionRoute?: string;
  timestamp: number;
}

export interface EmitErrorOptions {
  title?: string;
  fallbackMessage?: string;
  actionLabel?: string;
  actionRoute?: string;
}

export class ApiClientError extends Error {
  status: number;
  code?: string;
  details?: string[];
  reported: boolean;

  constructor(
    status: number,
    message: string,
    code?: string,
    details?: string[],
    reported = false,
  ) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
    this.details = details;
    this.reported = reported;
  }
}

interface CommonErrorTemplate {
  title: string;
  message: string;
  severity: ErrorSeverity;
  actionLabel?: string;
  actionRoute?: string;
}

export const COMMON_ERROR_META: Record<AppErrorCode, CommonErrorTemplate> = {
  NETWORK_ERROR: {
    title: "Connection Unavailable",
    message:
      "Unable to reach the AgeSecuritySystems server. Check your internet connection or verify the backend is running.",
    severity: "error",
  },
  TIMEOUT_ERROR: {
    title: "Request Timed Out",
    message: "The server took too long to respond. Please try again in a moment.",
    severity: "warning",
  },
  VALIDATION_ERROR: {
    title: "Invalid Input",
    message: "Please review the highlighted fields and correct any validation issues.",
    severity: "warning",
  },
  UNAUTHORIZED: {
    title: "Authentication Required",
    message: "Your credentials are invalid or your session has expired. Please sign in again.",
    severity: "error",
    actionLabel: "Go to Sign In",
    actionRoute: ROUTES.LOGIN,
  },
  FORBIDDEN: {
    title: "Access Denied",
    message: "You do not have permission to perform this action with your current account role.",
    severity: "error",
  },
  NOT_FOUND: {
    title: "Record Not Found",
    message: "The requested record or endpoint could not be found.",
    severity: "warning",
  },
  CONFLICT: {
    title: "Already Exists",
    message: "A matching record already exists or conflicts with current data.",
    severity: "warning",
  },
  RATE_LIMITED: {
    title: "Too Many Attempts",
    message: "You have made too many requests in a short time. Please wait a moment and retry.",
    severity: "warning",
  },
  SERVER_ERROR: {
    title: "Server Error",
    message: "Something went wrong on our server. Please try again shortly.",
    severity: "error",
  },
  UNKNOWN_ERROR: {
    title: "Unexpected Error",
    message: "An unexpected error occurred. Please try again.",
    severity: "error",
  },
};

const BETTER_AUTH_CODE_MAP: Record<
  string,
  { code: AppErrorCode; title: string; message?: string }
> = {
  INVALID_EMAIL_OR_PASSWORD: {
    code: "UNAUTHORIZED",
    title: "Invalid Credentials",
    message: "The email address or password you entered is incorrect.",
  },
  INVALID_PASSWORD: {
    code: "UNAUTHORIZED",
    title: "Incorrect Password",
    message: "The password you entered is incorrect. Please try again.",
  },
  USER_NOT_FOUND: {
    code: "UNAUTHORIZED",
    title: "Account Not Found",
    message: "No account exists with that email address.",
  },
  USER_ALREADY_EXISTS: {
    code: "CONFLICT",
    title: "Account Already Exists",
    message: "An account with this email address already exists. Try signing in instead.",
  },
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: {
    code: "CONFLICT",
    title: "Email Already Registered",
    message: "This email is already registered. Please sign in or use another email address.",
  },
  INVALID_EMAIL: {
    code: "VALIDATION_ERROR",
    title: "Invalid Email Address",
    message: "Please enter a valid email address.",
  },
  PASSWORD_TOO_SHORT: {
    code: "VALIDATION_ERROR",
    title: "Password Too Short",
    message: "Password must be at least 8 characters long.",
  },
  PASSWORD_TOO_LONG: {
    code: "VALIDATION_ERROR",
    title: "Password Too Long",
    message: "Password exceeds the maximum allowed length.",
  },
  SESSION_EXPIRED: {
    code: "UNAUTHORIZED",
    title: "Session Expired",
    message: "Your session has expired. Please sign in again to continue.",
  },
  FAILED_TO_GET_SESSION: {
    code: "UNAUTHORIZED",
    title: "Session Unavailable",
    message: "Could not verify your active session. Please sign in again.",
  },
  TOO_MANY_REQUESTS: {
    code: "RATE_LIMITED",
    title: "Too Many Attempts",
    message: "Too many authentication attempts. Please wait a moment before trying again.",
  },
};

export function extractErrorDetails(rawErrors: unknown): string[] | undefined {
  if (!rawErrors) return undefined;

  const details: string[] = [];

  if (Array.isArray(rawErrors)) {
    for (const item of rawErrors) {
      if (typeof item === "string" && item.trim()) {
        details.push(item.trim());
      } else if (item && typeof item === "object") {
        const record = item as Record<string, unknown>;
        const path = Array.isArray(record.path)
          ? record.path.filter((p) => typeof p === "string" || typeof p === "number").join(".")
          : typeof record.field === "string"
            ? record.field
            : "";
        const msg =
          typeof record.message === "string"
            ? record.message
            : typeof record.msg === "string"
              ? record.msg
              : "";
        if (msg) {
          details.push(path ? `${path}: ${msg}` : msg);
        }
      }
    }
  } else if (typeof rawErrors === "object") {
    for (const [key, val] of Object.entries(rawErrors as Record<string, unknown>)) {
      if (Array.isArray(val)) {
        for (const v of val) {
          if (typeof v === "string" && v.trim()) {
            details.push(`${key}: ${v.trim()}`);
          }
        }
      } else if (typeof val === "string" && val.trim()) {
        details.push(`${key}: ${val.trim()}`);
      }
    }
  }

  return details.length > 0 ? details.slice(0, 5) : undefined;
}

export function mapStatusToErrorCode(status?: number): AppErrorCode {
  if (status === undefined || status === 0) return "NETWORK_ERROR";
  if (status === 400 || status === 422) return "VALIDATION_ERROR";
  if (status === 401) return "UNAUTHORIZED";
  if (status === 403) return "FORBIDDEN";
  if (status === 404) return "NOT_FOUND";
  if (status === 408) return "TIMEOUT_ERROR";
  if (status === 409) return "CONFLICT";
  if (status === 429) return "RATE_LIMITED";
  if (status >= 500) return "SERVER_ERROR";
  return "UNKNOWN_ERROR";
}

function isNetworkFailureError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  if (err.name === "TypeError") {
    const msg = err.message.toLowerCase();
    return (
      msg.includes("failed to fetch") ||
      msg.includes("networkerror") ||
      msg.includes("load failed") ||
      msg.includes("network request failed")
    );
  }
  return false;
}

function createErrorId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `err-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function normalizeError(
  error: unknown,
  options?: EmitErrorOptions,
): AppErrorDescriptor {
  const timestamp = Date.now();
  const id = createErrorId();

  if (error instanceof ApiClientError) {
    const mappedAuth = error.code ? BETTER_AUTH_CODE_MAP[error.code] : undefined;
    const code = mappedAuth?.code ?? mapStatusToErrorCode(error.status);
    const template = COMMON_ERROR_META[code];

    return {
      id,
      code,
      title: options?.title ?? mappedAuth?.title ?? template.title,
      message:
        error.message.trim() ||
        mappedAuth?.message ||
        options?.fallbackMessage ||
        template.message,
      severity: template.severity,
      status: error.status > 0 ? error.status : undefined,
      rawCode: error.code,
      details: error.details,
      actionLabel: options?.actionLabel ?? template.actionLabel,
      actionRoute: options?.actionRoute ?? template.actionRoute,
      timestamp,
    };
  }

  if (isNetworkFailureError(error)) {
    const template = COMMON_ERROR_META.NETWORK_ERROR;
    return {
      id,
      code: "NETWORK_ERROR",
      title: options?.title ?? template.title,
      message: options?.fallbackMessage ?? template.message,
      severity: template.severity,
      timestamp,
    };
  }

  if (error instanceof DOMException && error.name === "AbortError") {
    const template = COMMON_ERROR_META.TIMEOUT_ERROR;
    return {
      id,
      code: "TIMEOUT_ERROR",
      title: options?.title ?? template.title,
      message: options?.fallbackMessage ?? template.message,
      severity: template.severity,
      timestamp,
    };
  }

  if (error instanceof Error) {
    const template = COMMON_ERROR_META.UNKNOWN_ERROR;
    return {
      id,
      code: "UNKNOWN_ERROR",
      title: options?.title ?? template.title,
      message: error.message.trim() || options?.fallbackMessage || template.message,
      severity: template.severity,
      timestamp,
    };
  }

  if (typeof error === "string" && error.trim()) {
    return {
      id,
      code: "UNKNOWN_ERROR",
      title: options?.title ?? COMMON_ERROR_META.UNKNOWN_ERROR.title,
      message: error.trim(),
      severity: "error",
      timestamp,
    };
  }

  const template = COMMON_ERROR_META.UNKNOWN_ERROR;
  return {
    id,
    code: "UNKNOWN_ERROR",
    title: options?.title ?? template.title,
    message: options?.fallbackMessage ?? template.message,
    severity: template.severity,
    timestamp,
  };
}

export function getErrorMessage(error: unknown, fallback?: string): string {
  return normalizeError(error, { fallbackMessage: fallback }).message;
}

type ErrorListener = (descriptor: AppErrorDescriptor) => void;

const listeners = new Set<ErrorListener>();

export function subscribeToErrors(listener: ErrorListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function emitError(error: unknown, options?: EmitErrorOptions): AppErrorDescriptor {
  const descriptor = normalizeError(error, options);
  if (error instanceof ApiClientError) {
    error.reported = true;
  }
  for (const listener of listeners) {
    listener(descriptor);
  }
  return descriptor;
}
