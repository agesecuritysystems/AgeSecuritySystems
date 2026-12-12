import { ShieldIcon } from "../components/dashboard/DashboardIcons";
import { navigate, ROUTES } from "../routes/paths";

export default function NotFoundPage() {
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center px-5 py-16 text-center"
      style={{ background: "var(--bg-base)", color: "var(--text-primary)" }}
    >
      <div
        className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl"
        style={{
          background: "var(--accent-soft-bg)",
          border: "1px solid var(--accent-soft-border)",
          color: "var(--accent-text)",
        }}
      >
        <ShieldIcon className="h-7 w-7" />
      </div>

      <p
        className="text-xs font-bold uppercase tracking-[0.22em]"
        style={{ color: "var(--accent-text)" }}
      >
        404 · Page Not Found
      </p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
        The link may be outdated or moved. Return to the main site or open your security portal.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => navigate(ROUTES.HOME)}
          className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition"
          style={{ background: "var(--accent-primary)" }}
        >
          Go to Home
        </button>
        <button
          type="button"
          onClick={() => navigate(ROUTES.DASHBOARD)}
          className="rounded-xl px-5 py-2.5 text-sm font-semibold transition"
          style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border-mid)",
            color: "var(--text-primary)",
          }}
        >
          Open Dashboard
        </button>
      </div>
    </div>
  );
}
