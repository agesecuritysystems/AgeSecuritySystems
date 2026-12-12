export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",
  SIGNUP: "/signup",
  DASHBOARD: "/dashboard",
} as const;

export const NAVIGATE_EVENT = "agesecurity:navigate";

export function navigate(to: string, options?: { replace?: boolean }): void {
  if (typeof window === "undefined") return;

  if (options?.replace) {
    window.history.replaceState({}, "", to);
  } else {
    window.history.pushState({}, "", to);
  }

  window.dispatchEvent(new CustomEvent(NAVIGATE_EVENT));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/**
 * Ensures redirect targets remain internal relative paths to avoid open redirects.
 */
export function getSafeRedirectPath(
  candidate: string | null | undefined,
  fallback: string = ROUTES.DASHBOARD,
): string {
  if (!candidate) return fallback;
  const trimmed = candidate.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallback;
  }
  return trimmed;
}

export function buildAuthPath(
  authRoute: typeof ROUTES.LOGIN | typeof ROUTES.REGISTER,
  redirectTo?: string,
): string {
  if (!redirectTo) return authRoute;
  const safeRedirect = getSafeRedirectPath(redirectTo, "");
  if (!safeRedirect) return authRoute;
  return `${authRoute}?redirect=${encodeURIComponent(safeRedirect)}`;
}
