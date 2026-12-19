// Checks whether the current user has one of the required roles for UI access.
// Note: This guard is for UX only. Real authorization is enforced by the backend.

import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { useUserProfile } from "../hooks/useUserProfile";
import type { UserRole } from "../types/user.types";

interface RoleGuardProps {
  allowedRoles: UserRole[];
  children: ReactNode;
  fallback?: ReactNode;
}

export default function RoleGuard({
  allowedRoles,
  children,
  fallback,
}: RoleGuardProps) {
  const { roles, isLoading } = useUserProfile();

  if (isLoading) {
    return (
      <div className="flex min-h-[260px] items-center justify-center rounded-2xl border border-slate-800/80 bg-slate-900/50 p-8 text-sm text-slate-400">
        Verifying permissions...
      </div>
    );
  }

  const authorized = roles.some((role) => allowedRoles.includes(role));

  if (!authorized) {
    if (fallback) {
      return <>{fallback}</>;
    }

    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-rose-500/25 bg-slate-900/80 p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-500/10 text-rose-400">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-6 w-6"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="11" width="18" height="11" rx="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>
        <h2 className="mt-4 text-lg font-semibold text-white">
          Access Restricted
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          Only administrators can view or manage this section. Your account
          remains protected with its assigned permissions.
        </p>
        <div className="mt-6">
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
