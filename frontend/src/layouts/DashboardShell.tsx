import { useState, type ReactNode } from "react";
import { useTheme, type Accent } from "../context/ThemeContext";
import type { CurrentUserProfile, DashboardLayoutRole } from "../types/dashboard";
import {
  ArrowLeftIcon,
  CloseIcon,
  MenuIcon,
  MoonIcon,
  SearchIcon,
  ShieldIcon,
  SunIcon,
} from "../components/dashboard/DashboardIcons";

export interface DashboardNavItem {
  id: string;
  label: string;
  icon: ReactNode;
  badge?: string | number;
}

interface DashboardShellProps {
  activeRole: DashboardLayoutRole;
  onRoleChange: (role: DashboardLayoutRole) => void;
  canSwitchPreviewRole: boolean;
  isLiveSession: boolean;
  liveUser: CurrentUserProfile | null;
  navItems: DashboardNavItem[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  pageTitle: string;
  pageSubtitle: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onNavigateHome: () => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
  children: ReactNode;
}

const accentOptions: { value: Accent; label: string; dot: string }[] = [
  { value: "blue", label: "Blue", dot: "#3b82f6" },
  { value: "purple", label: "Purple", dot: "#a855f7" },
  { value: "seagreen", label: "Sea Green", dot: "#10b981" },
];

const roleMeta: Record<
  DashboardLayoutRole,
  { label: string; shortLabel: string; tagline: string }
> = {
  user: {
    label: "Customer Portal",
    shortLabel: "Default User",
    tagline: "Orders, Invoices & AMC Care",
  },
  dealer: {
    label: "Dealer Partner Hub",
    shortLabel: "Dealer",
    tagline: "B2B Credit, Bulk Orders & GST",
  },
  admin: {
    label: "Admin Command Center",
    shortLabel: "Admin",
    tagline: "Sales, Inventory & Operations",
  },
};

export default function DashboardShell({
  activeRole,
  onRoleChange,
  canSwitchPreviewRole,
  isLiveSession,
  liveUser,
  navItems,
  activeTab,
  onTabChange,
  pageTitle,
  pageSubtitle,
  searchQuery,
  onSearchChange,
  onNavigateHome,
  onOpenAuth,
  onSignOut,
  children,
}: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { theme, accent, toggleTheme, setAccent } = useTheme();
  const isDark = theme === "dark";
  const currentRoleMeta = roleMeta[activeRole];

  const renderSidebarContent = (isMobile: boolean) => (
    <div className="flex h-full flex-col">
      {/* Brand header */}
      <div
        className="flex items-center justify-between px-5 py-5"
        style={{ borderBottom: "1px solid var(--border-subtle)" }}
      >
        <button
          type="button"
          onClick={onNavigateHome}
          className="flex items-center gap-3 text-left focus:outline-none"
        >
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl"
            style={{
              border: "1px solid var(--accent-soft-border)",
              background: "var(--accent-soft-bg)",
              color: "var(--accent-text)",
            }}
          >
            <ShieldIcon className="h-5 w-5" />
          </div>
          <div>
            <span
              className="block text-sm font-bold tracking-tight"
              style={{ color: "var(--text-primary)" }}
            >
              AgeSecurity
            </span>
            <span
              className="block text-[10px] font-semibold uppercase tracking-[0.18em]"
              style={{ color: "var(--accent-text)" }}
            >
              {currentRoleMeta.label}
            </span>
          </div>
        </button>

        {isMobile && (
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation sidebar"
            className="flex h-8 w-8 items-center justify-center rounded-lg"
            style={{ color: "var(--text-secondary)" }}
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Role indicator card */}
      <div className="px-4 pt-4">
        <div
          className="rounded-xl p-3.5"
          style={{
            background:
              "linear-gradient(135deg, var(--accent-gradient-from), var(--accent-gradient-via), var(--accent-gradient-to))",
            border: "1px solid var(--accent-soft-border)",
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className="text-[10px] font-bold uppercase tracking-[0.18em]"
              style={{ color: "var(--accent-text-muted)" }}
            >
              {isLiveSession ? "Live Workspace" : "Preview Mode"}
            </span>
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold"
              style={{
                background: "var(--status-bg)",
                border: "1px solid var(--status-border)",
                color: "var(--status-text)",
              }}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--status-dot)" }} />
              {currentRoleMeta.shortLabel}
            </span>
          </div>
          <p className="mt-1.5 text-xs font-medium" style={{ color: "var(--text-primary)" }}>
            {currentRoleMeta.tagline}
          </p>
        </div>
      </div>

      {/* Navigation items */}
      <nav aria-label="Dashboard navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const isActive = item.id === activeTab;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onTabChange(item.id);
                if (isMobile) setSidebarOpen(false);
              }}
              className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition"
              style={{
                background: isActive ? "var(--accent-soft-bg)" : "transparent",
                border: isActive
                  ? "1px solid var(--accent-soft-border)"
                  : "1px solid transparent",
                color: isActive ? "var(--accent-text)" : "var(--text-secondary)",
              }}
            >
              <span className="flex items-center gap-3">
                <span className="h-4 w-4 shrink-0">{item.icon}</span>
                <span>{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
                  style={{
                    background: isActive ? "var(--accent-primary)" : "var(--bg-surface-2)",
                    color: isActive ? "#ffffff" : "var(--text-secondary)",
                  }}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer actions */}
      <div
        className="space-y-3 p-4"
        style={{ borderTop: "1px solid var(--border-subtle)" }}
      >
        <button
          type="button"
          onClick={onNavigateHome}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition"
          style={{
            background: "var(--bg-surface-2)",
            border: "1px solid var(--border-subtle)",
            color: "var(--text-secondary)",
          }}
        >
          <ArrowLeftIcon className="h-3.5 w-3.5" />
          Back to Public Website
        </button>

        {isLiveSession && liveUser ? (
          <div
            className="flex items-center justify-between gap-2 rounded-xl p-3"
            style={{
              background: "var(--bg-surface-2)",
              border: "1px solid var(--border-subtle)",
            }}
          >
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                {liveUser.name}
              </p>
              <p className="truncate text-[11px]" style={{ color: "var(--text-muted)" }}>
                {liveUser.email}
              </p>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              className="shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition"
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-mid)",
                color: "var(--text-secondary)",
              }}
            >
              Sign out
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpenAuth}
            className="w-full rounded-xl px-4 py-2.5 text-xs font-semibold text-white transition"
            style={{ background: "var(--accent-primary)" }}
          >
            Sign In to Live Account
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div
      className="flex min-h-screen"
      style={{ background: "var(--bg-base)", color: "var(--text-primary)" }}
    >
      {/* Desktop persistent sidebar */}
      <aside
        className="hidden w-68 shrink-0 lg:block"
        style={{
          background: "var(--bg-surface)",
          borderRight: "1px solid var(--border-subtle)",
        }}
      >
        <div className="sticky top-0 h-screen">{renderSidebarContent(false)}</div>
      </aside>

      {/* Mobile drawer sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 backdrop-blur-sm"
            style={{ background: "rgba(2, 6, 23, 0.68)" }}
            onClick={() => setSidebarOpen(false)}
          />
          <aside
            className="relative z-10 h-full w-72 max-w-[85vw]"
            style={{
              background: "var(--bg-surface)",
              borderRight: "1px solid var(--border-mid)",
            }}
          >
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main workspace column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky top header */}
        <header
          className="sticky top-0 z-30 backdrop-blur-xl"
          style={{
            background: isDark ? "rgba(8, 13, 24, 0.80)" : "rgba(240, 244, 248, 0.85)",
            borderBottom: "1px solid var(--border-subtle)",
          }}
        >
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation sidebar"
                className="flex h-9 w-9 items-center justify-center rounded-lg lg:hidden"
                style={{
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-mid)",
                  color: "var(--text-primary)",
                }}
              >
                <MenuIcon className="h-4 w-4" />
              </button>

              <div>
                <h1 className="text-base font-bold tracking-tight sm:text-lg" style={{ color: "var(--text-primary)" }}>
                  {pageTitle}
                </h1>
                <p className="hidden text-xs sm:block" style={{ color: "var(--text-secondary)" }}>
                  {pageSubtitle}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Search bar */}
              <div className="relative hidden md:block">
                <SearchIcon
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
                  style={{ color: "var(--text-muted)" }}
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search orders, invoices, SKU..."
                  aria-label="Search dashboard records"
                  className="w-52 rounded-xl py-2 pl-9 pr-3 text-xs outline-none transition focus:w-64"
                  style={{
                    background: "var(--bg-surface)",
                    border: "1px solid var(--border-mid)",
                    color: "var(--text-primary)",
                  }}
                />
              </div>

              {/* Role Layout Switcher (Preview Mode or Admin inspection) */}
              {canSwitchPreviewRole && (
                <div
                  className="flex items-center rounded-xl p-1"
                  role="group"
                  aria-label="Switch dashboard role layout"
                  style={{
                    background: "var(--bg-surface)",
                    border: "1px solid var(--border-mid)",
                  }}
                >
                  {(["user", "dealer", "admin"] as DashboardLayoutRole[]).map((role) => {
                    const selected = activeRole === role;
                    return (
                      <button
                        key={role}
                        type="button"
                        onClick={() => onRoleChange(role)}
                        className="rounded-lg px-2.5 py-1.5 text-xs font-semibold transition"
                        style={{
                          background: selected ? "var(--accent-primary)" : "transparent",
                          color: selected ? "#ffffff" : "var(--text-secondary)",
                        }}
                      >
                        {roleMeta[role].shortLabel}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Accent palette */}
              <div
                className="hidden items-center gap-1.5 rounded-xl px-2.5 py-2 sm:flex"
                style={{
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-subtle)",
                }}
              >
                {accentOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setAccent(opt.value)}
                    aria-label={`Set accent to ${opt.label}`}
                    className="rounded-full transition"
                    style={{
                      width: 14,
                      height: 14,
                      background: opt.dot,
                      outline: accent === opt.value ? `2px solid ${opt.dot}` : "2px solid transparent",
                      outlineOffset: 2,
                      opacity: accent === opt.value ? 1 : 0.45,
                    }}
                  />
                ))}
              </div>

              {/* Theme toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
                className="flex h-9 w-9 items-center justify-center rounded-xl transition"
                style={{
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-mid)",
                  color: "var(--text-primary)",
                }}
              >
                {isDark ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </header>

        {/* Main view content */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
