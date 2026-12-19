// Consistent card wrapper for dashboard tables, charts, and panels.

import type { ReactNode } from "react";

interface DashboardSectionCardProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  noPadding?: boolean;
}

export default function DashboardSectionCard({
  title,
  subtitle,
  action,
  children,
  className = "",
  noPadding = false,
}: DashboardSectionCardProps) {
  return (
    <section
      className={`overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/65 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 px-5 py-4">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-white sm:text-base">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>
          )}
        </div>
        {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
      </div>

      <div className={noPadding ? "" : "p-5"}>{children}</div>
    </section>
  );
}
