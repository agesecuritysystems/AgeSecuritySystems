// Custom hook to fetch and expose the authenticated user's profile and roles.

import { useCallback, useEffect, useMemo, useState } from "react";

import { useAuth } from "../../auth/hooks/useAuth";
import { getMyProfile } from "../api/user.api";
import {
  DEFAULT_USER_ROLE,
  extractUserRoles,
  type UserProfile,
  type UserRole,
} from "../types/user.types";

export function useUserProfile() {
  const { user, isLoading: authLoading } = useAuth();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [resolvedUserId, setResolvedUserId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const userId = user?.id ?? null;

  const fetchProfile = useCallback(async () => {
    if (!userId) {
      setProfile(null);
      setResolvedUserId(null);
      setError(null);
      return;
    }

    setError(null);

    try {
      const response = await getMyProfile();
      setProfile(response.data);
    } catch {
      setProfile(null);
      setError("Unable to load profile details right now.");
    } finally {
      setResolvedUserId(userId);
    }
  }, [userId]);

  useEffect(() => {
    if (authLoading || !userId) return;

    let cancelled = false;

    void getMyProfile()
      .then((response) => {
        if (cancelled) return;
        setProfile(response.data);
        setError(null);
      })
      .catch(() => {
        if (cancelled) return;
        setProfile(null);
        setError("Unable to load profile details right now.");
      })
      .finally(() => {
        if (cancelled) return;
        setResolvedUserId(userId);
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, userId]);

  const activeProfile = userId && resolvedUserId === userId ? profile : null;
  const activeError = userId && resolvedUserId === userId ? error : null;
  const isLoading =
    authLoading || (userId !== null && resolvedUserId !== userId);

  const roles = useMemo<UserRole[]>(
    () =>
      activeProfile
        ? extractUserRoles(activeProfile.roleAssignments)
        : [DEFAULT_USER_ROLE],
    [activeProfile],
  );

  const hasRole = useCallback(
    (...allowedRoles: UserRole[]) =>
      roles.some((role) => allowedRoles.includes(role)),
    [roles],
  );

  const primaryRole: UserRole = roles.includes("ADMIN")
    ? "ADMIN"
    : roles.includes("STAFF")
      ? "STAFF"
      : roles.includes("DEALER")
        ? "DEALER"
        : DEFAULT_USER_ROLE;

  return {
    profile: activeProfile,
    roles,
    primaryRole,
    isAdmin: roles.includes("ADMIN"),
    isStaff: roles.includes("STAFF") || roles.includes("ADMIN"),
    isDealer: roles.includes("DEALER"),
    hasRole,
    isLoading,
    error: activeError,
    refetch: fetchProfile,
  };
}
