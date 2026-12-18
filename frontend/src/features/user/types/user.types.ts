// TypeScript interfaces for user profiles, roles and user-related API responses.


export type UserRole =
  | "CUSTOMER"
  | "DEALER"
  | "STAFF"
  | "ADMIN";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  roles: UserRole[];
  createdAt: string;
}

export interface UpdateUserProfile {
  name?: string;
  image?: string | null;
}
