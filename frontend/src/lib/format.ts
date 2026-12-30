
const indianCurrencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

const indianNumberFormatter = new Intl.NumberFormat("en-IN");

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

/**
 * Formats a number as Indian Rupees.
 * Example: 125000 -> ₹1,25,000.00
 */
export function formatInr(
  value: number | string | null | undefined
): string {
  const amount = Number(value ?? 0);

  if (!Number.isFinite(amount)) {
    return indianCurrencyFormatter.format(0);
  }

  return indianCurrencyFormatter.format(amount);
}

/**
 * Formats a number using the Indian numbering system.
 * Example: 125000 -> 1,25,000
 */
export function formatNumber(
  value: number | string | null | undefined
): string {
  const amount = Number(value ?? 0);

  if (!Number.isFinite(amount)) {
    return "0";
  }

  return indianNumberFormatter.format(amount);
}

/**
 * Formats a date for display.
 * Example: 2026-12-30 -> 30 Dec 2026
 */
export function formatDate(
  value: string | number | Date | null | undefined
): string {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return dateFormatter.format(date);
}

/**
 * Formats a date and time for display.
 */
export function formatDateTime(
  value: string | number | Date | null | undefined
): string {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/**
 * Formats a percentage.
 * Example: 15 -> 15%
 */
export function formatPercentage(
  value: number | string | null | undefined
): string {
  const amount = Number(value ?? 0);

  if (!Number.isFinite(amount)) {
    return "0%";
  }

  return `${amount}%`;
}

/**
 * Converts enum values into readable labels.
 * Example: IN_PROGRESS -> In Progress
 * Example: CUSTOMER_ACCOUNT -> Customer Account
 */
export function formatEnumLabel(
  value: string | null | undefined
): string {
  if (!value) {
    return "—";
  }

  return value
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

/**
 * Formats a date as a short month label.
 * Example: 2026-12-30 -> Dec 2026
 */
export function formatShortMonth(
  value: string | number | Date | null | undefined
): string {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-IN", {
    month: "short",
    year: "numeric",
  }).format(date);
}

// Backward-compatible alias for existing imports.
export const formatCurrency = formatInr;
