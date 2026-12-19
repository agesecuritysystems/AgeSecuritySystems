// KPI card component for displaying live values or clean awaiting-API placeholders.

import type { ReactNode } from "react";

type StatTone = "blue" | "emerald" | "amber" | "rose" | "slate";

interface DashboardStatCardProps {
  label: string;
  value: string;
  hint: string;
  tone?: StatTone;
  icon: ReactNode;
  isLoading?: boolean;
}

const toneClasses: Record<StatTone, { icon: string; glow: string }> = {
  blue: {
    icon: "border-blue-500/25 bg-blue-500/10 text-blue-400",
    glow: "bg-blue-500/15",
  },
  emerald: {
    icon: "border-emerald-500/25 bg-emerald-500/10 text-emerald-400",
    glow: "bg-emerald-500/15",
  },
  amber: {
    icon: "border-amber-500/25 bg-amber-500/10 text-amber-400",
    glow: "bg-amber-500/15",
  },
  rose: {
    icon: "border-rose-500/25 bg-rose-500/10 text-rose-400",
    glow: "bg-rose-500/15",
  },
  slate: {
    icon: "border-slate-700 bg-slate-800/80 text-slate-300",
    glow: "bg-slate-600/10",
  },
};

export default function DashboardStatCard({
  label,
  value,
  hint,
  tone = "blue",
  icon,
  isLoading = false,
}: DashboardStatCardProps) {
  const styles = toneClasses[tone];

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/70 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-slate-700/90">
      <div
        className={`pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full opacity-50 blur-2xl transition group-hover:opacity-80 ${styles.glow}`}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            {label}
          </p>
          {isLoading ? (
            <div className="mt-3 h-7 w-24 animate-pulse rounded-lg bg-slate-800" />
          ) : (
            <p className="mt-2.5 truncate text-2xl font-bold tracking-tight text-white tabular-nums sm:text-[28px]">
              {value}
            </p>
          )}
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${styles.icon}`}
        >
          {icon}
        </div>
      </div>

      <p className="relative mt-4 truncate text-xs text-slate-400">{hint}</p>
    </div>
  );
}
