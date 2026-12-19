// Top application header bar for the Dashboard shell.

import type { UserRole } from "../../user/types/user.types";
import { LogOutIcon, MenuIcon } from "./DashboardIcons";
import DashboardStatusBadge from "./DashboardStatusBadge";

interface DashboardTopbarProps {
  title: string;
  userName?: string | null;
  userEmail?: string | null;
  primaryRole: UserRole;
  signingOut: boolean;
  onOpenMobileMenu: () => void;
  onSignOut: () => void;
}

export default function DashboardTopbar({
  title,
  userName,
  userEmail,
  primaryRole,
  signingOut,
  onOpenMobileMenu,
  onSignOut,
}: DashboardTopbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-300 transition hover:border-slate-700 hover:text-white lg:hidden"
          >
            <MenuIcon className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold tracking-tight text-white sm:text-lg">
              {title}
            </h1>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <DashboardStatusBadge value={primaryRole} />

          <div className="hidden text-right sm:block">
            <p className="max-w-[160px] truncate text-xs font-semibold text-white">
              {userName ?? "Account"}
            </p>
            {userEmail && (
              <p className="max-w-[160px] truncate text-[11px] text-slate-400">
                {userEmail}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onSignOut}
            disabled={signingOut}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-700 hover:bg-slate-800 disabled:opacity-50"
          >
            <LogOutIcon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {signingOut ? "Signing out..." : "Sign out"}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
