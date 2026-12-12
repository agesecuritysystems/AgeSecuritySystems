import type { ReactNode } from "react";
import { ArrowLeftIcon, MoonIcon, ShieldIcon, SunIcon } from "../../components/dashboard/DashboardIcons";
import { useTheme } from "../../context/ThemeContext";
import { navigate, ROUTES } from "../../routes/paths";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  badgeText?: string;
  children: ReactNode;
}

const highlights = [
  {
    title: "CCTV, NVR & PoE Orders",
    description: "Track shipments, wholesale dealer pricing, and warranty coverage.",
  },
  {
    title: "GST-Compliant Billing",
    description: "Download CGST/SGST/IGST tax invoices and view payment ledgers anytime.",
  },
  {
    title: "Installation & AMC Dispatch",
    description: "Schedule on-site technicians and monitor active maintenance tickets.",
  },
];

export default function AuthLayout({
  title,
  subtitle,
  badgeText = "Secured by Better Auth",
  children,
}: AuthLayoutProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div
      className="relative flex min-h-screen flex-col overflow-hidden"
      style={{ background: "var(--bg-base)", color: "var(--text-primary)" }}
    >
      {/* Ambient accent glow */}
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[44rem] -translate-x-1/2 rounded-full blur-3xl"
        style={{ background: "var(--accent-glow)" }}
      />

      {/* Minimal top bar */}
      <header
        className="relative z-10"
        style={{ borderBottom: "1px solid var(--border-subtle)" }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <a
            href={ROUTES.HOME}
            onClick={(e) => {
              e.preventDefault();
              navigate(ROUTES.HOME);
            }}
            className="flex items-center gap-3"
          >
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl"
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
                className="block text-sm font-bold tracking-tight sm:text-base"
                style={{ color: "var(--text-primary)" }}
              >
                AgeSecuritySystems
              </span>
              <span
                className="block text-[10px] font-medium uppercase tracking-[0.18em]"
                style={{ color: "var(--text-muted)" }}
              >
                Security. Simplified.
              </span>
            </div>
          </a>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate(ROUTES.HOME)}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition"
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-mid)",
                color: "var(--text-secondary)",
              }}
            >
              <ArrowLeftIcon className="h-3.5 w-3.5" />
              Home
            </button>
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

      {/* Main split content */}
      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center px-5 py-10 sm:px-8">
        <div className="grid w-full items-center gap-10 lg:grid-cols-12">
          {/* Left brand panel (desktop) */}
          <div className="hidden lg:col-span-6 lg:block">
            <div
              className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold"
              style={{
                background: "var(--accent-soft-bg)",
                border: "1px solid var(--accent-soft-border)",
                color: "var(--accent-text)",
              }}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--status-dot)" }} />
              {badgeText}
            </div>

            <h1
              className="mt-5 text-4xl font-bold leading-tight tracking-tight"
              style={{ color: "var(--text-primary)" }}
            >
              One portal for your{" "}
              <span style={{ color: "var(--accent-text)" }}>surveillance, billing &amp; AMC</span>
            </h1>

            <p
              className="mt-4 max-w-lg text-sm leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              Sign in as a customer, authorized dealer, or operations staff member to manage CCTV
              orders, GST invoices, credit limits, and on-site service dispatch.
            </p>

            <div className="mt-8 space-y-4">
              {highlights.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl p-4"
                  style={{
                    background: "var(--bg-surface)",
                    border: "1px solid var(--border-subtle)",
                  }}
                >
                  <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right auth card */}
          <div className="lg:col-span-6">
            <div
              className="mx-auto w-full max-w-md rounded-3xl p-6 shadow-2xl sm:p-8"
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-mid)",
              }}
            >
              <div className="mb-6">
                <h2
                  className="text-xl font-bold tracking-tight sm:text-2xl"
                  style={{ color: "var(--text-primary)" }}
                >
                  {title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed sm:text-sm" style={{ color: "var(--text-secondary)" }}>
                  {subtitle}
                </p>
              </div>

              {children}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
