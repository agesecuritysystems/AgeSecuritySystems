import { createContext } from "react";
import type { AuthSessionUser } from "../types/auth";
import type { CurrentUserProfile, DashboardLayoutRole } from "../types/dashboard";

export interface AuthContextValue {
  user: AuthSessionUser | null;
  profile: CurrentUserProfile | null;
  dashboardRole: DashboardLayoutRole;
  isAuthenticated: boolean;
  isLoading: boolean;
  isSyncingProfile: boolean;
  refreshAuth: () => Promise<CurrentUserProfile | null>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
