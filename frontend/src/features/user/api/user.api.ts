// API functions for user profile and admin-only user role management.

import { apiClient } from "../../../lib/api-client";
import type {
  ApiSuccessResponse,
  UpdateUserProfileInput,
  UserListItem,
  UserProfile,
  UserRole,
  UserRoleAssignment,
} from "../types/user.types";

export const getMyProfile = async (): Promise<
  ApiSuccessResponse<UserProfile>
> => {
  const response = await apiClient.get<ApiSuccessResponse<UserProfile>>(
    "/users/me",
  );
  return response.data;
};

export const updateMyProfile = async (
  data: UpdateUserProfileInput,
): Promise<ApiSuccessResponse<UserProfile>> => {
  const response = await apiClient.patch<ApiSuccessResponse<UserProfile>>(
    "/users/me",
    data,
  );
  return response.data;
};

// Admin-only endpoints (enforced on backend via requireRole("ADMIN"))
export const listUsers = async (): Promise<
  ApiSuccessResponse<UserListItem[]>
> => {
  const response = await apiClient.get<ApiSuccessResponse<UserListItem[]>>(
    "/users",
  );
  return response.data;
};

export const getUserById = async (
  userId: string,
): Promise<ApiSuccessResponse<UserProfile>> => {
  const response = await apiClient.get<ApiSuccessResponse<UserProfile>>(
    `/users/${encodeURIComponent(userId)}`,
  );
  return response.data;
};

export const assignUserRole = async (
  userId: string,
  role: UserRole,
): Promise<ApiSuccessResponse<UserRoleAssignment>> => {
  const response = await apiClient.patch<
    ApiSuccessResponse<UserRoleAssignment>
  >(`/users/${encodeURIComponent(userId)}/role`, { role });
  return response.data;
};

export const revokeUserRole = async (
  userId: string,
  role: UserRole,
): Promise<ApiSuccessResponse<UserRoleAssignment[]>> => {
  const response = await apiClient.delete<
    ApiSuccessResponse<UserRoleAssignment[]>
  >(
    `/users/${encodeURIComponent(userId)}/role/${encodeURIComponent(role)}`,
  );
  return response.data;
};
