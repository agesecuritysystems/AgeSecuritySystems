import { createAuthClient } from "better-auth/react";

const rawApiBase = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? "";
const resolvedOrigin =
  rawApiBase.length > 0
    ? rawApiBase.replace(/\/+$/, "")
    : typeof window !== "undefined"
      ? window.location.origin
      : "http://localhost:5173";

/**
 * Shared Better Auth React client.
 * Uses relative /api/auth in dev (proxied via Vite to the Express backend)
 * or VITE_API_BASE_URL + /api/auth when deployed across origins.
 */
export const authClient = createAuthClient({
  baseURL: resolvedOrigin,
  basePath: "/api/auth",
  fetchOptions: {
    credentials: "include",
  },
});
