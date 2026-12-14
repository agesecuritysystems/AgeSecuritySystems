// Reads the current session and exposes logout functionality.


import { authClient } from "../../../lib/auth-client";
import { logoutUser } from "../api/auth.api";

export function useAuth() {
  const sessionState = authClient.useSession();

  const logout = async () => {
    const { error } = await logoutUser();

    if (error) {
      throw new Error(error.message);
    }
  };

  return {
    session: sessionState.data,
    user: sessionState.data?.user ?? null,
    isLoading: sessionState.isPending,
    error: sessionState.error,
    logout,
    refetch: sessionState.refetch,
  };
}
