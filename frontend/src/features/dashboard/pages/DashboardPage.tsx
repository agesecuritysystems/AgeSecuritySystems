// Main Dashboard layout shell wrapping all /dashboard/* nested routes.

import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../../auth/hooks/useAuth";
import { useUserProfile } from "../../user/hooks/useUserProfile";
import DashboardSidebar from "../components/DashboardSidebar";
import DashboardTopbar from "../components/DashboardTopbar";
import type { DashboardSectionKey } from "../types/dashboard.types";

const routeMeta: Array<{
  path: string;
  key: DashboardSectionKey;
  title: string;
}> = [
  { path: "/dashboard/orders", key: "orders", title: "Sales Orders" },
  {
    path: "/dashboard/invoices",
    key: "invoices",
    title: "Invoices & Payments",
  },
  {
    path: "/dashboard/inventory",
    key: "inventory",
    title: "Inventory & Stock",
  },
  { path: "/dashboard/customers", key: "customers", title: "Customers" },
  { path: "/dashboard/dealers", key: "dealers", title: "Dealers" },
  { path: "/dashboard/services", key: "services", title: "Service & AMC" },
  { path: "/dashboard/users", key: "users", title: "Users & Roles" },
  { path: "/dashboard/profile", key: "profile", title: "My Profile" },
  { path: "/dashboard", key: "overview", title: "Dashboard Overview" },
];

export default function DashboardPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { profile, roles, primaryRole } = useUserProfile();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const currentMeta =
    routeMeta.find((item) => location.pathname.startsWith(item.path)) ??
    routeMeta[routeMeta.length - 1];

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await logout();
      navigate("/login", { replace: true });
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="flex min-h-screen">
        <DashboardSidebar
          activeKey={currentMeta.key}
          roles={roles}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <DashboardTopbar
            title={currentMeta.title}
            userName={profile?.name ?? user?.name}
            userEmail={profile?.email ?? user?.email}
            primaryRole={primaryRole}
            signingOut={signingOut}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onSignOut={() => void handleSignOut()}
          />

          <main className="relative flex-1 overflow-x-hidden px-4 py-6 sm:px-6 lg:px-8">
            <div className="pointer-events-none absolute -top-24 left-1/3 h-72 w-[36rem] rounded-full bg-blue-600/10 blur-3xl" />
            <div className="relative mx-auto w-full max-w-7xl">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
