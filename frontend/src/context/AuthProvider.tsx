import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { signOutUser } from "../api/auth.api";
import { fetchCurrentUser } from "../api/user.api";
import { authClient } from "../lib/auth-client";
import { resolveDashboardRoleFromProfile, type AuthSessionUser } from "../types/auth";
import type { CurrentUserProfile } from "../types/dashboard";
import { AuthContext, type AuthContextValue } from "./auth-context";

interface ProfileFetchState {
  userId: string | null;
  profile: CurrentUserProfile | null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: sessionData, isPending: sessionPending, refetch } = authClient.useSession();
  const [profileState, setProfileState] = useState<ProfileFetchState>({
    userId: null,
    profile: null,
  });
  const [manualSyncing, setManualSyncing] = useState(false);

  const sessionUser: AuthSessionUser | null = useMemo(() => {
    if (!sessionData?.user) return null;
    return {
      id: sessionData.user.id,
      name: sessionData.user.name,
      email: sessionData.user.email,
      emailVerified: sessionData.user.emailVerified,
      image: sessionData.user.image ?? null,
    };
  }, [sessionData]);

  const sessionUserId = sessionUser?.id ?? null;

  useEffect(() => {
    if (sessionPending || !sessionUserId) return;

    let active = true;
    fetchCurrentUser({ silent: true })
      .then((nextProfile) => {
        if (active) {
          setProfileState({ userId: sessionUserId, profile: nextProfile });
        }
      })
      .catch(() => {
        if (active) {
          setProfileState({ userId: sessionUserId, profile: null });
        }
      });

    return () => {
      active = false;
    };
  }, [sessionPending, sessionUserId]);

  const profile = useMemo(() => {
    if (!sessionUserId) return null;
    return profileState.userId === sessionUserId ? profileState.profile : null;
  }, [profileState, sessionUserId]);

  const isSyncingProfile =
    manualSyncing || (Boolean(sessionUserId) && profileState.userId !== sessionUserId);

  const refreshAuth = useCallback(async (): Promise<CurrentUserProfile | null> => {
    setManualSyncing(true);
    try {
      await refetch();
      const nextProfile = await fetchCurrentUser();
      setProfileState({ userId: nextProfile.id, profile: nextProfile });
      return nextProfile;
    } catch {
      setProfileState({ userId: null, profile: null });
      return null;
    } finally {
      setManualSyncing(false);
    }
  }, [refetch]);

  const signOut = useCallback(async (): Promise<void> => {
    try {
      await signOutUser();
    } finally {
      setProfileState({ userId: null, profile: null });
      await refetch();
    }
  }, [refetch]);

  const dashboardRole = useMemo(() => resolveDashboardRoleFromProfile(profile), [profile]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: sessionUser,
      profile,
      dashboardRole,
      isAuthenticated: sessionUser !== null,
      isLoading: sessionPending,
      isSyncingProfile,
      refreshAuth,
      signOut,
    }),
    [
      sessionUser,
      profile,
      dashboardRole,
      sessionPending,
      isSyncingProfile,
      refreshAuth,
      signOut,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
