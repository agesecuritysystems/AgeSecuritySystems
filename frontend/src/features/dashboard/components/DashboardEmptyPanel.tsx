// Clean empty state panel shown before API integration or when no records exist.

import type { ReactNode } from "react";

import { DatabaseIcon } from "./DashboardIcons";

interface DashboardEmptyPanelProps {
  title: string;
  description: string;
  endpointHint?: string;
  action?: ReactNode;
}

export default function DashboardEmptyPanel({
  title,
  description,
  endpointHint,
  action,
}: DashboardEmptyPanelProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-700/80 bg-slate-950/50 px-6 py-12 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-400">
        <DatabaseIcon className="h-5 w-5" />
      </div>

      <h4 className="mt-4 text-sm font-semibold text-white">{title}</h4>
      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">
        {description}
      </p>

      {endpointHint && (
        <code className="mt-3 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-blue-300">
          {endpointHint}
        </code>
      )}

      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
