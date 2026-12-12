import type { UpdatedUserProfile, UpdateMyProfilePayload } from "../types/auth";
import type { CurrentUserProfile } from "../types/dashboard";
import { apiGet, apiPatch } from "./client";

export function fetchCurrentUser(options?: { silent?: boolean }): Promise<CurrentUserProfile> {
  return apiGet<CurrentUserProfile>("/api/v1/users/me", {
    silentErrorPopup: options?.silent,
  });
}

export function updateMyUserProfile(
  payload: UpdateMyProfilePayload,
): Promise<UpdatedUserProfile> {
  return apiPatch<UpdatedUserProfile, UpdateMyProfilePayload>("/api/v1/users/me", payload);
}
