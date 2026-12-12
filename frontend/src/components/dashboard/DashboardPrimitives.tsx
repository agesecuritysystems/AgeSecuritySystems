import { useState, type ReactNode } from "react";
import { formatEnumLabel, formatInr, formatShortMonth } from "../../lib/format";
import { CloseIcon } from "./DashboardIcons";

interface StatCardProps {
  label: string;
  value: string;
  sublabel?: string;
  badge?: string;
  tone?: "accent" | "success" | "warning" | "danger" | "neutral";
  icon?: ReactNode;
}

const toneStyles: Record<
  NonNullable<StatCardProps["tone"]>,
  { bg: string; border: string; text: string }
> = {
  accent: {
    bg: "var(--accent-soft-bg)",
    border: "var(--accent-soft-border)",
    text: "var(--accent-text)",
  },
  success: {
    bg: "var(--status-bg)",
    border: "var(--status-border)",
    text: "var(--status-text)",
  },
  warning: {
    bg: "rgba(245, 158, 11, 0.10)",
    border: "rgba(245, 158, 11, 0.28)",
    text: "#f59e0b",
  },
  danger: {
    bg: "rgba(239, 68, 68, 0.10)",
    border: "rgba(239, 68, 68, 0.28)",
    text: "#ef4444",
  },
  neutral: {
    bg: "var(--bg-surface-3)",
    border: "var(--border-mid)",
    text: "var(--text-secondary)",
  },
};

export function StatCard({
  label,
  value,
  sublabel,
  badge,
  tone = "accent",
  icon,
}: StatCardProps) {
  const t = toneStyles[tone];

  return (
    <div
      className="group relative overflow-hidden rounded-2xl p-5 transition duration-200 hover:-translate-y-0.5"
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border-subtle)",
        boxShadow: "0 8px 30px -18px rgba(0,0,0,0.35)",
      }}
    >
      <div
        className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full opacity-50 blur-2xl transition group-hover:opacity-80"
        style={{ background: t.bg }}
      />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            className="text-xs font-semibold uppercase tracking-[0.12em]"
            style={{ color: "var(--text-muted)" }}
          >
            {label}
          </p>
          <p
            className="mt-2.5 truncate text-2xl font-bold tracking-tight sm:text-[28px]"
            style={{ color: "var(--text-primary)" }}
          >
            {value}
          </p>
        </div>
        {icon && (
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
            style={{
              background: t.bg,
              border: `1px solid ${t.border}`,
              color: t.text,
            }}
          >
            {icon}
          </div>
        )}
      </div>

      {(sublabel || badge) && (
        <div className="relative mt-4 flex items-center justify-between gap-2">
          <span className="truncate text-xs" style={{ color: "var(--text-secondary)" }}>
            {sublabel}
          </span>
          {badge && (
            <span
              className="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
              style={{
                background: t.bg,
                border: `1px solid ${t.border}`,
                color: t.text,
              }}
            >
              {badge}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

const badgePalette: Record<string, { bg: string; border: string; text: string; dot: string }> = {
  ACTIVE: {
    bg: "var(--status-bg)",
    border: "var(--status-border)",
    text: "var(--status-text)",
    dot: "var(--status-dot)",
  },
  PAID: {
    bg: "var(--status-bg)",
    border: "var(--status-border)",
    text: "var(--status-text)",
    dot: "var(--status-dot)",
  },
  COMPLETED: {
    bg: "var(--status-bg)",
    border: "var(--status-border)",
    text: "var(--status-text)",
    dot: "var(--status-dot)",
  },
  FULFILLED: {
    bg: "var(--status-bg)",
    border: "var(--status-border)",
    text: "var(--status-text)",
    dot: "var(--status-dot)",
  },
  CONFIRMED: {
    bg: "var(--accent-soft-bg)",
    border: "var(--accent-soft-border)",
    text: "var(--accent-text)",
    dot: "var(--accent-primary)",
  },
  SCHEDULED: {
    bg: "var(--accent-soft-bg)",
    border: "var(--accent-soft-border)",
    text: "var(--accent-text)",
    dot: "var(--accent-primary)",
  },
  ISSUED: {
    bg: "var(--accent-soft-bg)",
    border: "var(--accent-soft-border)",
    text: "var(--accent-text)",
    dot: "var(--accent-primary)",
  },
  IN_PROGRESS: {
    bg: "var(--accent-soft-bg)",
    border: "var(--accent-soft-border)",
    text: "var(--accent-text)",
    dot: "var(--accent-primary)",
  },
  PENDING: {
    bg: "rgba(245, 158, 11, 0.12)",
    border: "rgba(245, 158, 11, 0.30)",
    text: "#f59e0b",
    dot: "#f59e0b",
  },
  PARTIALLY_PAID: {
    bg: "rgba(245, 158, 11, 0.12)",
    border: "rgba(245, 158, 11, 0.30)",
    text: "#f59e0b",
    dot: "#f59e0b",
  },
  WAITING_FOR_PARTS: {
    bg: "rgba(245, 158, 11, 0.12)",
    border: "rgba(245, 158, 11, 0.30)",
    text: "#f59e0b",
    dot: "#f59e0b",
  },
  OPEN: {
    bg: "rgba(59, 130, 246, 0.12)",
    border: "rgba(59, 130, 246, 0.30)",
    text: "var(--accent-text)",
    dot: "var(--accent-primary)",
  },
  HIGH: {
    bg: "rgba(249, 115, 22, 0.12)",
    border: "rgba(249, 115, 22, 0.32)",
    text: "#fb923c",
    dot: "#f97316",
  },
  URGENT: {
    bg: "rgba(239, 68, 68, 0.12)",
    border: "rgba(239, 68, 68, 0.34)",
    text: "#ef4444",
    dot: "#ef4444",
  },
  SUSPENDED: {
    bg: "rgba(239, 68, 68, 0.12)",
    border: "rgba(239, 68, 68, 0.34)",
    text: "#ef4444",
    dot: "#ef4444",
  },
  OVERDUE: {
    bg: "rgba(239, 68, 68, 0.12)",
    border: "rgba(239, 68, 68, 0.34)",
    text: "#ef4444",
    dot: "#ef4444",
  },
  FAILED: {
    bg: "rgba(239, 68, 68, 0.12)",
    border: "rgba(239, 68, 68, 0.34)",
    text: "#ef4444",
    dot: "#ef4444",
  },
  CANCELLED: {
    bg: "rgba(148, 163, 184, 0.12)",
    border: "rgba(148, 163, 184, 0.25)",
    text: "var(--text-secondary)",
    dot: "#94a3b8",
  },
  VOID: {
    bg: "rgba(148, 163, 184, 0.12)",
    border: "rgba(148, 163, 184, 0.25)",
    text: "var(--text-secondary)",
    dot: "#94a3b8",
  },
  DRAFT: {
    bg: "rgba(148, 163, 184, 0.12)",
    border: "rgba(148, 163, 184, 0.25)",
    text: "var(--text-secondary)",
    dot: "#94a3b8",
  },
};

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  const palette = badgePalette[status] ?? badgePalette.DRAFT;
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide"
      style={{
        background: palette.bg,
        border: `1px solid ${palette.border}`,
        color: palette.text,
      }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: palette.dot }} />
      {label ?? formatEnumLabel(status)}
    </span>
  );
}

interface SectionCardProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  noPadding?: boolean;
}

export function SectionCard({
  title,
  subtitle,
  action,
  children,
  className = "",
  noPadding = false,
}: SectionCardProps) {
  return (
    <section
      className={`overflow-hidden rounded-2xl ${className}`}
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border-subtle)",
      }}
    >
      <div
        className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
        style={{ borderBottom: "1px solid var(--border-subtle)" }}
      >
        <div>
          <h3 className="text-sm font-semibold sm:text-base" style={{ color: "var(--text-primary)" }}>
            {title}
          </h3>
          {subtitle && (
            <p className="mt-0.5 text-xs" style={{ color: "var(--text-secondary)" }}>
              {subtitle}
            </p>
          )}
        </div>
        {action && <div className="flex items-center gap-2">{action}</div>}
      </div>
      <div className={noPadding ? "" : "p-5"}>{children}</div>
    </section>
  );
}

export function CreditGauge({
  creditLimit,
  usedAmount,
}: {
  creditLimit: number;
  usedAmount: number;
}) {
  const safeLimit = Math.max(creditLimit, 0);
  const ratio = safeLimit > 0 ? Math.min(usedAmount / safeLimit, 1) : 0;
  const pct = Math.round(ratio * 100);
  const available = Math.max(safeLimit - usedAmount, 0);
  const barColor =
    pct >= 85 ? "#ef4444" : pct >= 65 ? "#f59e0b" : "var(--accent-primary)";

  return (
    <div
      className="rounded-xl p-4"
      style={{
        background: "var(--bg-surface-2)",
        border: "1px solid var(--border-subtle)",
      }}
    >
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium" style={{ color: "var(--text-secondary)" }}>
          Credit Utilization
        </span>
        <span className="font-bold" style={{ color: "var(--text-primary)" }}>
          {pct}% used
        </span>
      </div>

      <div
        className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full"
        style={{ background: "var(--border-mid)" }}
      >
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, background: barColor }}
        />
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
        <div>
          <span className="block text-[11px]" style={{ color: "var(--text-muted)" }}>
            Limit
          </span>
          <span className="font-semibold" style={{ color: "var(--text-primary)" }}>
            {formatInr(safeLimit)}
          </span>
        </div>
        <div>
          <span className="block text-[11px]" style={{ color: "var(--text-muted)" }}>
            Utilized
          </span>
          <span className="font-semibold" style={{ color: "var(--text-primary)" }}>
            {formatInr(usedAmount)}
          </span>
        </div>
        <div>
          <span className="block text-[11px]" style={{ color: "var(--text-muted)" }}>
            Available
          </span>
          <span className="font-semibold" style={{ color: "var(--status-text)" }}>
            {formatInr(available)}
          </span>
        </div>
      </div>
    </div>
  );
}

interface TrendPoint {
  month: string;
  invoiceCount: number;
  totalSales: string;
  totalTax: string;
}

export function MonthlyRevenueChart({ data }: { data: TrendPoint[] }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <EmptyState
        title="No monthly sales trend yet"
        description="Issued and paid GST invoices will populate this chart automatically."
      />
    );
  }

  const values = data.map((d) => Number(d.totalSales) || 0);
  const maxVal = Math.max(...values, 1);
  const activePoint = hoveredIdx !== null ? data[hoveredIdx] : data[data.length - 1];

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>
            {hoveredIdx !== null ? "Selected Month" : "Latest Month"}:{" "}
            <strong style={{ color: "var(--text-primary)" }}>
              {formatShortMonth(activePoint.month)}
            </strong>
          </span>
          <p className="mt-0.5 text-lg font-bold" style={{ color: "var(--text-primary)" }}>
            {formatInr(activePoint.totalSales)}
            <span className="ml-2 text-xs font-normal" style={{ color: "var(--text-secondary)" }}>
              ({activePoint.invoiceCount} invoices · GST {formatInr(activePoint.totalTax)})
            </span>
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs" style={{ color: "var(--text-secondary)" }}>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: "var(--accent-primary)" }} />
            Gross Sales
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: "var(--status-dot)" }} />
            GST Share
          </span>
        </div>
      </div>

      <div className="grid h-48 items-end gap-2.5 pt-4" style={{ gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))` }}>
        {data.map((point, idx) => {
          const total = Number(point.totalSales) || 0;
          const tax = Number(point.totalTax) || 0;
          const heightPct = Math.max(Math.round((total / maxVal) * 100), 8);
          const taxPct = total > 0 ? Math.min(Math.round((tax / total) * 100), 35) : 0;
          const isHovered = hoveredIdx === idx;

          return (
            <button
              key={point.month}
              type="button"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onFocus={() => setHoveredIdx(idx)}
              className="group flex h-full flex-col items-center justify-end gap-2 text-left focus:outline-none"
            >
              <div className="relative flex w-full max-w-[46px] flex-1 items-end">
                <div
                  className="relative flex w-full flex-col justify-end overflow-hidden rounded-t-lg transition-all duration-300"
                  style={{
                    height: `${heightPct}%`,
                    background: isHovered
                      ? "var(--accent-primary-hover)"
                      : "var(--accent-primary)",
                    opacity: hoveredIdx !== null && !isHovered ? 0.65 : 1,
                    boxShadow: isHovered ? "0 0 20px var(--accent-glow)" : "none",
                  }}
                >
                  <div
                    className="w-full"
                    style={{
                      height: `${taxPct}%`,
                      background: "var(--status-dot)",
                      opacity: 0.85,
                    }}
                  />
                </div>
              </div>
              <span
                className="text-[11px] font-medium"
                style={{ color: isHovered ? "var(--text-primary)" : "var(--text-muted)" }}
              >
                {formatShortMonth(point.month)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-xl px-6 py-10 text-center"
      style={{
        background: "var(--bg-surface-2)",
        border: "1px dashed var(--border-mid)",
      }}
    >
      <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
        {title}
      </p>
      <p className="mt-1.5 max-w-sm text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ModalDialog({
  open,
  title,
  subtitle,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="fixed inset-0 backdrop-blur-sm"
        style={{ background: "rgba(2, 6, 23, 0.70)" }}
        onClick={onClose}
      />
      <div
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl shadow-2xl"
        style={{
          background: "var(--bg-surface)",
          border: "1px solid var(--border-mid)",
        }}
      >
        <div
          className="flex items-start justify-between gap-4 px-6 py-4"
          style={{ borderBottom: "1px solid var(--border-subtle)" }}
        >
          <div>
            <h2 id="modal-title" className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs" style={{ color: "var(--text-secondary)" }}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg transition"
            style={{
              background: "var(--bg-surface-2)",
              color: "var(--text-secondary)",
            }}
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[80vh] overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}
