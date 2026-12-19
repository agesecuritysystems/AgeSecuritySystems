// Responsive role-aware navigation sidebar for the Dashboard.

import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import type { UserRole } from "../../user/types/user.types";
import type { DashboardSectionKey } from "../types/dashboard.types";
import {
  BuildingIcon,
  CloseIcon,
  InventoryIcon,
  InvoiceIcon,
  OrdersIcon,
  OverviewIcon,
  ShieldIcon,
  ShieldUserIcon,
  UserCircleIcon,
  UsersIcon,
  WrenchIcon,
} from "./DashboardIcons";

export interface DashboardNavItem {
  key: DashboardSectionKey;
  label: string;
  to: string;
  icon: ReactNode;
  group: "main" | "operations" | "account";
  allowedRoles?: UserRole[];
}

const navItems: DashboardNavItem[] = [
  {
    key: "overview",
    label: "Overview",
    to: "/dashboard",
    icon: <OverviewIcon className="h-4 w-4" />,
    group: "main",
  },
  {
    key: "orders",
    label: "Sales Orders",
    to: "/dashboard/orders",
    icon: <OrdersIcon className="h-4 w-4" />,
    group: "main",
  },
  {
    key: "invoices",
    label: "Invoices & Payments",
    to: "/dashboard/invoices",
    icon: <InvoiceIcon className="h-4 w-4" />,
    group: "main",
  },
  {
    key: "services",
    label: "Service & AMC",
    to: "/dashboard/services",
    icon: <WrenchIcon className="h-4 w-4" />,
    group: "main",
  },
  {
    key: "inventory",
    label: "Inventory & Stock",
    to: "/dashboard/inventory",
    icon: <InventoryIcon className="h-4 w-4" />,
    group: "operations",
    allowedRoles: ["ADMIN", "STAFF"],
  },
  {
    key: "customers",
    label: "Customers",
    to: "/dashboard/customers",
    icon: <UsersIcon className="h-4 w-4" />,
    group: "operations",
    allowedRoles: ["ADMIN", "STAFF"],
  },
  {
    key: "dealers",
    label: "Dealers",
    to: "/dashboard/dealers",
    icon: <BuildingIcon className="h-4 w-4" />,
    group: "operations",
    allowedRoles: ["ADMIN", "STAFF"],
  },
  {
    key: "users",
    label: "Users & Roles",
    to: "/dashboard/users",
    icon: <ShieldUserIcon className="h-4 w-4" />,
    group: "operations",
    allowedRoles: ["ADMIN"],
  },
  {
    key: "profile",
    label: "My Profile",
    to: "/dashboard/profile",
    icon: <UserCircleIcon className="h-4 w-4" />,
    group: "account",
  },
];

interface DashboardSidebarProps {
  activeKey: DashboardSectionKey;
  roles: UserRole[];
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export default function DashboardSidebar({
  activeKey,
  roles,
  mobileOpen,
  onCloseMobile,
}: DashboardSidebarProps) {
  const visibleItems = navItems.filter(
    (item) =>
      !item.allowedRoles ||
      item.allowedRoles.some((role) => roles.includes(role)),
  );

  const renderGroup = (
    group: DashboardNavItem["group"],
    heading: string,
  ) => {
    const items = visibleItems.filter((item) => item.group === group);
    if (items.length === 0) return null;

    return (
      <div className="space-y-1">
        <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
          {heading}
        </p>
        {items.map((item) => {
          const isActive = item.key === activeKey;
          return (
            <Link
              key={item.key}
              to={item.to}
              onClick={onCloseMobile}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? "border border-blue-500/30 bg-blue-500/12 text-blue-300"
                  : "border border-transparent text-slate-400 hover:bg-slate-800/70 hover:text-white"
              }`}
            >
              <span className={isActive ? "text-blue-400" : "text-slate-500"}>
                {item.icon}
              </span>
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>
    );
  };

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Brand header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-4">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/10 text-blue-400">
            <ShieldIcon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <span className="block truncate text-sm font-bold tracking-tight text-white">
              Age Security
            </span>
            <span className="block truncate text-[10px] font-medium uppercase tracking-[0.18em] text-slate-500">
              Control Portal
            </span>
          </div>
        </Link>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close sidebar"
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
        >
          <CloseIcon className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation groups */}
      <nav
        aria-label="Dashboard navigation"
        className="flex-1 space-y-6 overflow-y-auto px-3 py-5"
      >
        {renderGroup("main", "Workspace")}
        {renderGroup("operations", "Operations")}
        {renderGroup("account", "Account")}
      </nav>

      {/* Back to website */}
      <div className="border-t border-slate-800/80 p-3">
        <Link
          to="/"
          className="flex items-center justify-center rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2.5 text-xs font-semibold text-slate-300 transition hover:border-slate-700 hover:bg-slate-800 hover:text-white"
        >
          Back to Website
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-800/80 bg-slate-950/90 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Close navigation overlay"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-slate-800 bg-slate-950 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
