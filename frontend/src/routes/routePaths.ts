
/**
 * Centralized route definitions.
 *
 * Keep URL definitions here instead of scattering
 * hardcoded paths throughout the application.
 */

export const ROUTE_PATHS = {
  home: "/",

  auth: {
    login: "/login",
    register: "/register",
  },

  dashboard: {
    root: "/dashboard",
    users: "/dashboard/users",
    profile: "/profile",
  },
} as const;

/**
 * Dynamic route builders.
 */
export const ROUTE_BUILDERS = {
  dashboardSection: (section: string) =>
    `/dashboard/${section}`,
} as const;
