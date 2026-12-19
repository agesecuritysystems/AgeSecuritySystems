// Semantic status and role badge component for the dashboard.

interface DashboardStatusBadgeProps {
  value: string;
  label?: string;
}

const badgeStyles: Record<string, string> = {
  ADMIN: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  STAFF: "border-indigo-500/30 bg-indigo-500/10 text-indigo-300",
  DEALER: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  CUSTOMER: "border-blue-500/30 bg-blue-500/10 text-blue-300",
  ACTIVE: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  PAID: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  COMPLETED: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  FULFILLED: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  PENDING: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  PARTIALLY_PAID: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  WAITING_FOR_PARTS: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  SUSPENDED: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  FAILED: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  URGENT: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  CANCELLED: "border-slate-600/40 bg-slate-800/80 text-slate-300",
  DRAFT: "border-slate-600/40 bg-slate-800/80 text-slate-300",
};

const defaultStyle = "border-blue-500/25 bg-blue-500/10 text-blue-300";

function formatLabel(raw: string): string {
  return raw
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default function DashboardStatusBadge({
  value,
  label,
}: DashboardStatusBadgeProps) {
  const classes = badgeStyles[value] ?? defaultStyle;

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${classes}`}
    >
      {label ?? formatLabel(value)}
    </span>
  );
}
