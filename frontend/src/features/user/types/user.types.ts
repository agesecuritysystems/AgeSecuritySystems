// TypeScript interfaces for user profiles, roles, and user-related API responses.

export const DEFAULT_USER_ROLE = "CUSTOMER" as const;

export const ALL_USER_ROLES = [
  "CUSTOMER",
  "DEALER",
  "STAFF",
  "ADMIN",
] as const;

export type UserRole = (typeof ALL_USER_ROLES)[number];

export interface UserRoleAssignment {
  role: UserRole;
}

export interface DealerSummary {
  id: string;
  status: "PENDING" | "ACTIVE" | "SUSPENDED";
  creditLimit: string;
}

export interface CustomerProfileSummary {
  id: string;
  type: "INDIVIDUAL" | "BUSINESS";
  name: string;
  phone: string | null;
  dealer?: DealerSummary | null;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  createdAt: string;
  updatedAt?: string;
  roleAssignments: UserRoleAssignment[];
  customerProfile?: CustomerProfileSummary | null;
}

export interface UserListItem {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  createdAt: string;
  roleAssignments: UserRoleAssignment[];
}

export interface UpdateUserProfileInput {
  name?: string;
  image?: string | null;
}

export interface ApiSuccessResponse<T> {
  success: true;
  message?: string;
  count?: number;
  data: T;
}

/**
 * Normalizes role assignments from the backend, defaulting to CUSTOMER
 * when a user has no explicit assignments yet.
 * Frontend role checks are for UI convenience only — the backend enforces
 * real authorization on every protected endpoint.
 */
export function extractUserRoles(
  assignments?: UserRoleAssignment[] | null,
): UserRole[] {
  if (!assignments || assignments.length === 0) {
    return [DEFAULT_USER_ROLE];
  }

  return Array.from(new Set(assignments.map((item) => item.role)));
}
