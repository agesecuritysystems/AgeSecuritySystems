import { useCallback, useEffect, useState } from "react";
import { CloseIcon } from "../dashboard/DashboardIcons";
import type { AppErrorCode, AppErrorDescriptor } from "../../lib/errors";
import { useNavigate } from "react-router-dom";

interface ErrorPopupCardProps {
  error: AppErrorDescriptor;
  durationMs: number;
  onDismiss: (id: string) => void;
}

const severityPalette: Record<
  AppErrorDescriptor["severity"],
  {
    accent: string;
    softBg: string;
    softBorder: string;
    pillText: string;
    glow: string;
  }
> = {
  error: {
    accent: "#ef4444",
    softBg: "rgba(239, 68, 68, 0.12)",
    softBorder: "rgba(239, 68, 68, 0.30)",
    pillText: "#f87171",
    glow: "rgba(239, 68, 68, 0.16)",
  },
  warning: {
    accent: "#f59e0b",
    softBg: "rgba(245, 158, 11, 0.12)",
    softBorder: "rgba(245, 158, 11, 0.32)",
    pillText: "#fbbf24",
    glow: "rgba(245, 158, 11, 0.16)",
  },
};

function ErrorCategoryIcon({ code }: { code: AppErrorCode }) {
  if (code === "NETWORK_ERROR" || code === "TIMEOUT_ERROR") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-4 w-4"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2 2l20 20" />
        <path d="M8.5 16.5a5 5 0 0 1 7 0" />
        <path d="M5 13a10 10 0 0 1 5.17-2.66" />
        <path d="M13.83 10.34A10 10 0 0 1 19 13" />
        <path d="M12 20h.01" />
      </svg>
    );
  }

  if (code === "UNAUTHORIZED" || code === "FORBIDDEN") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-4 w-4"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="11" width="18" height="11" rx="2" />
        <path d="M7 11V7a5 5 0 0 1 9.9-1" />
      </svg>
    );
  }

  if (
    code === "VALIDATION_ERROR" ||
    code === "CONFLICT" ||
    code === "RATE_LIMITED"
  ) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-4 w-4"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
        <path d="M12 9v4" />
        <path d="M12 17h.01" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="h-4 w-4"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4" />
      <path d="M12 16h.01" />
    </svg>
  );
}

function formatCodeBadge(error: AppErrorDescriptor): string {
  if (error.status) return `HTTP ${error.status}`;
  return error.code.replace(/_/g, " ");
}

export default function ErrorPopupCard({
  error,
  durationMs,
  onDismiss,
}: ErrorPopupCardProps) {
  const navigate = useNavigate();

  const [paused, setPaused] = useState(false);
  const [remainingMs, setRemainingMs] = useState(durationMs);

  const palette = severityPalette[error.severity];

  const handleActionClick = useCallback(() => {
    if (error.actionRoute) {
      navigate(error.actionRoute);
    }

    onDismiss(error.id);
  }, [error.actionRoute, error.id, navigate, onDismiss]);

  useEffect(() => {
    if (paused) return;

    const startedAt = Date.now();
    const timer = window.setTimeout(() => {
      onDismiss(error.id);
    }, remainingMs);

    return () => {
      window.clearTimeout(timer);
      const elapsed = Date.now() - startedAt;
      setRemainingMs((prev) => Math.max(prev - elapsed, 0));
    };
  }, [error.id, onDismiss, paused, remainingMs]);

  const showAction =
    Boolean(error.actionLabel && error.actionRoute) &&
    (typeof window === "undefined" ||
      window.location.pathname !== error.actionRoute);

  return (
    <div
      role="alert"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="error-popup-card relative overflow-hidden rounded-2xl shadow-2xl backdrop-blur-xl"
      style={{
        background: "var(--bg-surface)",
        border: `1px solid ${palette.softBorder}`,
        boxShadow: `0 18px 45px -16px rgba(2, 6, 23, 0.55), 0 0 28px -12px ${palette.glow}`,
      }}
    >
      {/* Top gradient accent line */}
      <div
        className="h-1 w-full"
        style={{
          background: `linear-gradient(90deg, ${palette.accent}, transparent)`,
        }}
      />

      {/* Ambient corner glow */}
      <div
        className="pointer-events-none absolute -left-8 -top-8 h-24 w-24 rounded-full blur-2xl"
        style={{ background: palette.glow }}
      />

      <div className="relative p-4">
        <div className="flex items-start gap-3">
          {/* Icon badge */}
          <div
            className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
            style={{
              background: palette.softBg,
              border: `1px solid ${palette.softBorder}`,
              color: palette.accent,
            }}
          >
            <ErrorCategoryIcon code={error.code} />
          </div>

          {/* Content */}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3
                className="text-sm font-semibold leading-tight"
                style={{ color: "var(--text-primary)" }}
              >
                {error.title}
              </h3>
              <span
                className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                style={{
                  background: palette.softBg,
                  border: `1px solid ${palette.softBorder}`,
                  color: palette.pillText,
                }}
              >
                {formatCodeBadge(error)}
              </span>
            </div>

            <p
              className="mt-1 text-xs leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              {error.message}
            </p>

            {error.details && error.details.length > 0 && (
              <ul
                className="mt-2 space-y-1 rounded-xl px-3 py-2 text-[11px]"
                style={{
                  background: "var(--bg-surface-2)",
                  border: "1px solid var(--border-subtle)",
                  color: "var(--text-secondary)",
                }}
              >
                {error.details.map((detail, idx) => (
                  <li
                    key={`${error.id}-d-${idx}`}
                    className="flex items-start gap-1.5"
                  >
                    <span style={{ color: palette.accent }}>•</span>
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            )}

            {showAction && (
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleActionClick}
                  className="rounded-lg px-3 py-1.5 text-[11px] font-semibold text-white transition"
                  style={{ background: "var(--accent-primary)" }}
                >
                  {error.actionLabel}
                </button>
              </div>
            )}
          </div>

          {/* Dismiss button */}
          <button
            type="button"
            onClick={() => onDismiss(error.id)}
            aria-label="Dismiss error notification"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition"
            style={{
              background: "var(--bg-surface-2)",
              color: "var(--text-secondary)",
            }}
          >
            <CloseIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Auto-dismiss countdown bar */}
      <div
        className="h-0.5 w-full"
        style={{ background: "var(--border-subtle)" }}
      >
        <div
          className="error-popup-progress h-full w-full"
          style={{
            background: palette.accent,
            animationDuration: `${durationMs}ms`,
          }}
        />
      </div>
    </div>
  );
}
