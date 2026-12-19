// Admin-only modal for assigning or revoking user roles.
// Real authorization is enforced on the backend by requireRole("ADMIN").

import { useEffect, useState } from "react";

import {
  ALL_USER_ROLES,
  extractUserRoles,
  type UserListItem,
  type UserRole,
} from "../../user/types/user.types";
import { CloseIcon } from "./DashboardIcons";
import DashboardStatusBadge from "./DashboardStatusBadge";

interface UserRoleManagerModalProps {
  user: UserListItem | null;
  currentAdminId?: string;
  submitting: boolean;
  error: string | null;
  onClose: () => void;
  onAssignRole: (userId: string, role: UserRole) => Promise<void>;
  onRevokeRole: (userId: string, role: UserRole) => Promise<void>;
}

export default function UserRoleManagerModal({
  user,
  currentAdminId,
  submitting,
  error,
  onClose,
  onAssignRole,
  onRevokeRole,
}: UserRoleManagerModalProps) {
  const [selectedRole, setSelectedRole] = useState<UserRole>("STAFF");

  useEffect(() => {
    if (!user) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [user, onClose]);

  if (!user) return null;

  const assignedRoles = extractUserRoles(user.roleAssignments);
  const unassignedRoles = ALL_USER_ROLES.filter(
    (role) => !assignedRoles.includes(role),
  );
  const isSelf = currentAdminId === user.id;

  const handleAssign = async () => {
    if (assignedRoles.includes(selectedRole)) return;
    await onAssignRole(user.id, selectedRole);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="role-modal-title"
    >
      <button
        type="button"
        aria-label="Close modal overlay"
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
      />

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-900 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 px-6 py-4">
          <div className="min-w-0">
            <h2
              id="role-modal-title"
              className="text-base font-semibold text-white"
            >
              Manage User Roles
            </h2>
            <p className="mt-0.5 truncate text-xs text-slate-400">
              {user.name} · {user.email}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-slate-950 text-slate-400 transition hover:text-white"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
              {error}
            </div>
          )}

          {/* Currently assigned roles */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Assigned Roles
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {assignedRoles.map((role) => {
                const disableRemove =
                  submitting ||
                  (isSelf && role === "ADMIN") ||
                  (assignedRoles.length === 1 && role === "CUSTOMER");

                return (
                  <div
                    key={role}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-950/70 py-1 pl-2 pr-1.5"
                  >
                    <DashboardStatusBadge value={role} />
                    <button
                      type="button"
                      disabled={disableRemove}
                      onClick={() => void onRevokeRole(user.id, role)}
                      title={
                        isSelf && role === "ADMIN"
                          ? "You cannot remove your own ADMIN role"
                          : `Remove ${role} role`
                      }
                      aria-label={`Remove ${role} role`}
                      className="flex h-5 w-5 items-center justify-center rounded-full text-slate-400 transition hover:bg-rose-500/20 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <CloseIcon className="h-3 w-3" />
                    </button>
                  </div>
                );
              })}
            </div>
            <p className="mt-2 text-[11px] text-slate-500">
              Every user defaults to CUSTOMER if all elevated roles are removed.
            </p>
          </div>

          {/* Assign a new role */}
          <div className="border-t border-slate-800 pt-4">
            <label
              htmlFor="assign-role-select"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-400"
            >
              Assign Role
            </label>
            {unassignedRoles.length === 0 ? (
              <p className="mt-2 text-xs text-slate-400">
                This user already has all available roles assigned.
              </p>
            ) : (
              <div className="mt-2.5 flex gap-2.5">
                <select
                  id="assign-role-select"
                  value={
                    unassignedRoles.includes(selectedRole)
                      ? selectedRole
                      : unassignedRoles[0]
                  }
                  onChange={(event) =>
                    setSelectedRole(event.target.value as UserRole)
                  }
                  disabled={submitting}
                  className="flex-1 rounded-xl border border-slate-700/80 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
                >
                  {unassignedRoles.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleAssign()}
                  className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-50"
                >
                  {submitting ? "Saving..." : "Assign"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
