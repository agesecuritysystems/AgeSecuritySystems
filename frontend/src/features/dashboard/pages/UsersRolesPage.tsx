// Admin-only Users & Role Management page.
// Uses zero demo data and interacts only with admin-protected backend endpoints.

import { useCallback, useState } from "react";

import {
  assignUserRole,
  listUsers,
  revokeUserRole,
} from "../../user/api/user.api";
import RoleGuard from "../../user/components/RoleGuard";
import { useUserProfile } from "../../user/hooks/useUserProfile";
import {
  extractUserRoles,
  type UserListItem,
  type UserRole,
} from "../../user/types/user.types";
import DashboardEmptyPanel from "../components/DashboardEmptyPanel";
import { RefreshIcon } from "../components/DashboardIcons";
import DashboardSectionCard from "../components/DashboardSectionCard";
import DashboardStatusBadge from "../components/DashboardStatusBadge";
import UserRoleManagerModal from "../components/UserRoleManagerModal";

function UsersRolesContent() {
  const { profile: currentAdmin } = useUserProfile();

  const [users, setUsers] = useState<UserListItem[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [activeUser, setActiveUser] = useState<UserListItem | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await listUsers();
      setUsers(response.data);
      setHasLoaded(true);
    } catch {
      setError("Unable to load users from the backend API.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleAssignRole = async (userId: string, role: UserRole) => {
    setSubmitting(true);
    setModalError(null);

    try {
      await assignUserRole(userId, role);
      const response = await listUsers();
      setUsers(response.data);
      const updated = response.data.find((item) => item.id === userId) ?? null;
      setActiveUser(updated);
    } catch {
      setModalError("Failed to assign role. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevokeRole = async (userId: string, role: UserRole) => {
    setSubmitting(true);
    setModalError(null);

    try {
      await revokeUserRole(userId, role);
      const response = await listUsers();
      setUsers(response.data);
      const updated = response.data.find((item) => item.id === userId) ?? null;
      setActiveUser(updated);
    } catch {
      setModalError("Failed to revoke role. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-white">
            Users &amp; Role Management
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            All new accounts default to CUSTOMER. Only administrators can assign
            or revoke elevated roles.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchUsers()}
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-50"
        >
          <RefreshIcon
            className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
          />
          {isLoading ? "Loading..." : hasLoaded ? "Refresh Users" : "Load Users"}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200"
        >
          {error}
        </div>
      )}

      <DashboardSectionCard
        title="Registered Accounts"
        subtitle="Role updates are enforced strictly by ADMIN middleware on the server."
        noPadding={users.length > 0}
      >
        {users.length === 0 ? (
          <DashboardEmptyPanel
            title={
              hasLoaded ? "No users returned by API" : "Users not loaded yet"
            }
            description={
              hasLoaded
                ? "The user directory endpoint returned zero accounts."
                : "Click Load Users to fetch live registered accounts and manage role assignments. No demo records are displayed."
            }
            endpointHint="GET /api/v1/users"
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">User</th>
                  <th className="px-5 py-3.5 font-semibold">Roles</th>
                  <th className="px-5 py-3.5 font-semibold">Joined</th>
                  <th className="px-5 py-3.5 text-right font-semibold">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {users.map((item) => {
                  const assignedRoles = extractUserRoles(item.roleAssignments);
                  return (
                    <tr key={item.id} className="hover:bg-slate-800/30">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-white">{item.name}</p>
                        <p className="text-xs text-slate-400">{item.email}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap gap-1.5">
                          {assignedRoles.map((role) => (
                            <DashboardStatusBadge key={role} value={role} />
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-400">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setModalError(null);
                            setActiveUser(item);
                          }}
                          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-300"
                        >
                          Manage Roles
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </DashboardSectionCard>

      <UserRoleManagerModal
        user={activeUser}
        currentAdminId={currentAdmin?.id}
        submitting={submitting}
        error={modalError}
        onClose={() => {
          setModalError(null);
          setActiveUser(null);
        }}
        onAssignRole={handleAssignRole}
        onRevokeRole={handleRevokeRole}
      />
    </div>
  );
}

export default function UsersRolesPage() {
  return (
    <RoleGuard allowedRoles={["ADMIN"]}>
      <UsersRolesContent />
    </RoleGuard>
  );
}
