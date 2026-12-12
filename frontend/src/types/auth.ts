import type { CurrentUserProfile, DashboardLayoutRole } from "./dashboard";

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
}

export interface UpdateMyProfilePayload {
  name?: string;
  image?: string | null;
}

export interface UpdatedUserProfile {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  updatedAt: string;
}

export interface AuthSessionUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;
}

export function resolveDashboardRoleFromProfile(
  profile: CurrentUserProfile | null | undefined,
): DashboardLayoutRole {
  if (!profile) return "user";
  const roles = new Set(profile.roleAssignments.map((r) => r.role));
  if (roles.has("ADMIN") || roles.has("STAFF")) {
    return "admin";
  }
  if (roles.has("DEALER") || profile.customerProfile?.dealer?.status === "ACTIVE") {
    return "dealer";
  }
  return "user";
}
