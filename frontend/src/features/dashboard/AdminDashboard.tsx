import { useMemo, useState } from "react";
import {
  EmptyState,
  MonthlyRevenueChart,
  SectionCard,
  StatCard,
  StatusBadge,
} from "../../components/dashboard/DashboardPrimitives";
import {
  AlertTriangleIcon,
  BuildingIcon,
  InvoiceIcon,
  OrdersIcon,
  RefreshIcon,
  TrendUpIcon,
} from "../../components/dashboard/DashboardIcons";
import { updateDealerStatus } from "../../lib/api";
import { getErrorMessage } from "../../lib/errors";
import { formatDate, formatEnumLabel, formatInr, formatInrCompact } from "../../lib/format";
import type {
  AdminDashboardOverview,
  AdminOutstandingReport,
  AdminSalesAnalytics,
  DealerRecord,
  DealerStatus,
  ServiceRequest,
} from "../../types/dashboard";

interface AdminDashboardProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  searchQuery: string;
  isLiveSession: boolean;
  isAdminUser: boolean;
  overview: AdminDashboardOverview;
  sales: AdminSalesAnalytics;
  dealers: DealerRecord[];
  outstanding: AdminOutstandingReport;
  serviceRequests: ServiceRequest[];
  dateRange: "all" | "30d" | "90d";
  onDateRangeChange: (range: "all" | "30d" | "90d") => void;
  onRefresh: () => void;
}

export default function AdminDashboard({
  activeTab,
  onTabChange,
  searchQuery,
  isLiveSession,
  isAdminUser,
  overview,
  sales,
  dealers,
  outstanding,
  serviceRequests,
  dateRange,
  onDateRangeChange,
  onRefresh,
}: AdminDashboardProps) {
  const [localDealers, setLocalDealers] = useState<DealerRecord[]>(dealers);
  const [dealerFilter, setDealerFilter] = useState<"ALL" | DealerStatus>("ALL");
  const [busyDealerId, setBusyDealerId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const dealerList = isLiveSession ? dealers : localDealers;
  const q = searchQuery.trim().toLowerCase();

  const filteredDealers = useMemo(() => {
    return dealerList.filter((d) => {
      if (dealerFilter !== "ALL" && d.status !== dealerFilter) return false;
      if (!q) return true;
      return (
        d.customer.name.toLowerCase().includes(q) ||
        (d.customer.gstin ?? "").toLowerCase().includes(q) ||
        (d.customer.email ?? "").toLowerCase().includes(q)
      );
    });
  }, [dealerList, dealerFilter, q]);

  const filteredAlerts = useMemo(() => {
    if (!q) return overview.stockAlerts.alerts;
    return overview.stockAlerts.alerts.filter(
      (a) =>
        a.product.name.toLowerCase().includes(q) ||
        a.product.sku.toLowerCase().includes(q) ||
        (a.product.brand?.name ?? "").toLowerCase().includes(q),
    );
  }, [overview.stockAlerts.alerts, q]);

  const filteredServiceRequests = useMemo(() => {
    if (!q) return serviceRequests;
    return serviceRequests.filter(
      (sr) =>
        sr.title.toLowerCase().includes(q) ||
        (sr.requestNumber ?? "").toLowerCase().includes(q) ||
        (sr.customer?.name ?? "").toLowerCase().includes(q),
    );
  }, [serviceRequests, q]);

  const handleDealerTransition = async (
    dealerId: string,
    nextStatus: DealerStatus,
    defaultLimit?: string,
  ) => {
    setBusyDealerId(dealerId);
    setFeedback(null);
    try {
      if (isLiveSession && isAdminUser) {
        await updateDealerStatus(dealerId, {
          status: nextStatus,
          ...(defaultLimit ? { creditLimit: defaultLimit } : {}),
        });
        onRefresh();
      } else {
        setLocalDealers((prev) =>
          prev.map((d) =>
            d.id === dealerId
              ? {
                  ...d,
                  status: nextStatus,
                  ...(defaultLimit && Number(d.creditLimit) === 0 ? { creditLimit: defaultLimit } : {}),
                }
              : d,
          ),
        );
      }
      setFeedback(`Dealer status updated to ${formatEnumLabel(nextStatus)}.`);
    } catch (err) {
      setFeedback(getErrorMessage(err, "Failed to update dealer status."));
    } finally {
      setBusyDealerId(null);
    }
  };

  const maxMethodAmount = Math.max(
    ...overview.payments.byMethod.map((m) => Number(m.amount) || 0),
    1,
  );
  const maxProductRev = Math.max(
    ...sales.topProducts.map((p) => Number(p.revenue) || 0),
    1,
  );

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className="flex items-center justify-between rounded-xl px-4 py-3 text-xs font-medium"
          style={{
            background: "var(--status-bg)",
            border: "1px solid var(--status-border)",
            color: "var(--status-text)",
          }}
        >
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback(null)} className="font-bold">
            Dismiss
          </button>
        </div>
      )}

      {/* Executive Header Strip */}
      <div
        className="flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center"
        style={{
          background:
            "linear-gradient(135deg, var(--accent-gradient-from), var(--accent-gradient-via), var(--accent-gradient-to))",
          border: "1px solid var(--accent-soft-border)",
        }}
      >
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider"
              style={{
                background: "var(--accent-soft-bg)",
                border: "1px solid var(--accent-soft-border)",
                color: "var(--accent-text)",
              }}
            >
              Operations Command Center
            </span>
            <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
              {overview.businessStats.customers.total} Customers · {overview.businessStats.dealers.active} Active Dealers ·{" "}
              {overview.businessStats.products.active} Active SKUs
            </span>
          </div>
          <h2 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl" style={{ color: "var(--text-primary)" }}>
            Age Security Systems — Business Pulse
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="flex items-center rounded-xl p-1"
            style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border-mid)",
            }}
          >
            {(
              [
                { id: "all", label: "All Time" },
                { id: "90d", label: "90D" },
                { id: "30d", label: "30D" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onDateRangeChange(opt.id)}
                className="rounded-lg px-3 py-1.5 text-xs font-semibold transition"
                style={{
                  background: dateRange === opt.id ? "var(--accent-primary)" : "transparent",
                  color: dateRange === opt.id ? "#ffffff" : "var(--text-secondary)",
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition"
            style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border-mid)",
              color: "var(--text-primary)",
            }}
          >
            <RefreshIcon className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {/* 4 Executive KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total GST Sales"
          value={formatInrCompact(overview.sales.totalSalesAmount)}
          sublabel={`${overview.sales.invoiceCount} invoices · GST ${formatInrCompact(overview.sales.totalTaxAmount)}`}
          tone="accent"
          icon={<TrendUpIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Collected vs Due"
          value={formatInrCompact(overview.payments.totalCollected)}
          sublabel={`Outstanding ${formatInrCompact(overview.payments.netCustomerOutstanding)}`}
          badge={
            overview.payments.overdueInvoicesCount > 0
              ? `${overview.payments.overdueInvoicesCount} Overdue`
              : "Healthy"
          }
          tone={overview.payments.overdueInvoicesCount > 0 ? "danger" : "success"}
          icon={<InvoiceIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Active Order Pipeline"
          value={formatInrCompact(overview.orders.activeOrderValue)}
          sublabel={`${overview.orders.totalOrders} total orders · ${overview.businessStats.dealers.pending} pending dealers`}
          tone="warning"
          icon={<OrdersIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Stock & Urgent Alerts"
          value={`${overview.stockAlerts.lowStockCount} Low / ${overview.businessStats.serviceRequests.openUrgentCount} Urgent`}
          sublabel={`${overview.stockAlerts.outOfStockCount} out of stock · ${overview.stockAlerts.totalUnitsInStock} units total`}
          tone={
            overview.stockAlerts.outOfStockCount > 0 ||
            overview.businessStats.serviceRequests.openUrgentCount > 0
              ? "danger"
              : "success"
          }
          icon={<AlertTriangleIcon className="h-5 w-5" />}
        />
      </div>

      {/* Overview Tab */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Analytics Row */}
          <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
            <SectionCard
              title="Monthly Revenue & GST Trend"
              subtitle="Issued and paid invoice volume across recent months"
            >
              <MonthlyRevenueChart data={sales.monthlyTrend} />
            </SectionCard>

            <SectionCard
              title="Top Performing SKUs"
              subtitle="Highest revenue security hardware"
            >
              {sales.topProducts.length === 0 ? (
                <EmptyState
                  title="No product sales recorded"
                  description="Product revenue rankings will populate once invoices are issued."
                />
              ) : (
                <div className="space-y-4">
                  {sales.topProducts.map((item, idx) => {
                    const rev = Number(item.revenue) || 0;
                    const widthPct = Math.max(Math.round((rev / maxProductRev) * 100), 10);
                    return (
                      <div key={item.productId} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <div className="min-w-0">
                            <span className="mr-2 font-bold" style={{ color: "var(--accent-text)" }}>
                              0{idx + 1}
                            </span>
                            <span className="truncate font-semibold" style={{ color: "var(--text-primary)" }}>
                              {item.productName}
                            </span>
                          </div>
                          <span className="shrink-0 font-bold" style={{ color: "var(--text-primary)" }}>
                            {formatInrCompact(item.revenue)}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div
                            className="h-2 flex-1 overflow-hidden rounded-full"
                            style={{ background: "var(--bg-surface-2)" }}
                          >
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${widthPct}%`, background: "var(--accent-primary)" }}
                            />
                          </div>
                          <span className="w-16 text-right text-[11px]" style={{ color: "var(--text-muted)" }}>
                            {item.quantitySold} units
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </SectionCard>
          </div>

          {/* Operations Row */}
          <div className="grid gap-6 lg:grid-cols-2">
            <SectionCard
              title="Inventory Reorder Alerts"
              subtitle="Active products at or below reorder threshold"
              action={
                <button
                  type="button"
                  onClick={() => onTabChange("inventory")}
                  className="text-xs font-semibold"
                  style={{ color: "var(--accent-text)" }}
                >
                  All alerts →
                </button>
              }
            >
              {filteredAlerts.length === 0 ? (
                <EmptyState
                  title="All inventory healthy"
                  description="No active SKUs are currently below their reorder level."
                />
              ) : (
                <div className="space-y-3">
                  {filteredAlerts.slice(0, 4).map((alert) => {
                    const isOut = alert.quantity === 0;
                    const ratio =
                      alert.reorderLevel > 0
                        ? Math.min(Math.round((alert.quantity / alert.reorderLevel) * 100), 100)
                        : 0;
                    return (
                      <div
                        key={alert.productId}
                        className="rounded-xl p-3.5"
                        style={{
                          background: "var(--bg-surface-2)",
                          border: isOut
                            ? "1px solid rgba(239, 68, 68, 0.35)"
                            : "1px solid var(--border-subtle)",
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                              {alert.product.name}
                            </p>
                            <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                              {alert.product.sku} · {alert.product.category?.name ?? "Hardware"}
                            </p>
                          </div>
                          <StatusBadge
                            status={isOut ? "URGENT" : "PENDING"}
                            label={isOut ? "Out of Stock" : `${alert.quantity} left`}
                          />
                        </div>
                        <div className="mt-2.5 flex items-center gap-3">
                          <div
                            className="h-1.5 flex-1 overflow-hidden rounded-full"
                            style={{ background: "var(--border-mid)" }}
                          >
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${Math.max(ratio, isOut ? 4 : 12)}%`,
                                background: isOut ? "#ef4444" : "#f59e0b",
                              }}
                            />
                          </div>
                          <span className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                            Min {alert.reorderLevel}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </SectionCard>

            <SectionCard
              title="Collections by Payment Mode"
              subtitle={`${overview.payments.completedPaymentCount} verified receipts`}
              action={
                <button
                  type="button"
                  onClick={() => onTabChange("finance")}
                  className="text-xs font-semibold"
                  style={{ color: "var(--accent-text)" }}
                >
                  Overdue report →
                </button>
              }
            >
              <div className="space-y-4">
                {overview.payments.byMethod.map((m) => {
                  const val = Number(m.amount) || 0;
                  const pct = Math.max(Math.round((val / maxMethodAmount) * 100), 8);
                  return (
                    <div key={m.method} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold" style={{ color: "var(--text-primary)" }}>
                          {formatEnumLabel(m.method)}
                        </span>
                        <span style={{ color: "var(--text-secondary)" }}>
                          <strong style={{ color: "var(--text-primary)" }}>{formatInr(m.amount)}</strong> ·{" "}
                          {m.count} txns
                        </span>
                      </div>
                      <div
                        className="h-2 overflow-hidden rounded-full"
                        style={{ background: "var(--bg-surface-2)" }}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${pct}%`, background: "var(--status-dot)" }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </SectionCard>
          </div>

          {/* Bottom Row: Recent Orders & Pending Dealer Approvals */}
          <div className="grid gap-6 lg:grid-cols-2">
            <SectionCard title="Recent Orders" subtitle="Latest customer & dealer order activity" noPadding>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr style={{ borderBottom: "1px solid var(--border-subtle)", color: "var(--text-muted)" }}>
                      <th className="px-5 py-3 font-semibold">Order</th>
                      <th className="px-5 py-3 font-semibold">Party</th>
                      <th className="px-5 py-3 font-semibold">Amount</th>
                      <th className="px-5 py-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {overview.orders.recentOrders.map((ord) => (
                      <tr key={ord.id} style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                        <td className="px-5 py-3.5 font-semibold" style={{ color: "var(--text-primary)" }}>
                          {ord.orderNumber}
                        </td>
                        <td className="px-5 py-3.5" style={{ color: "var(--text-secondary)" }}>
                          {ord.customer.name}
                        </td>
                        <td className="px-5 py-3.5 font-bold" style={{ color: "var(--text-primary)" }}>
                          {formatInr(ord.totalAmount)}
                        </td>
                        <td className="px-5 py-3.5">
                          <StatusBadge status={ord.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </SectionCard>

            <SectionCard
              title="Dealer Onboarding & Approval Queue"
              subtitle="Review partner applications and credit limits"
              action={
                <button
                  type="button"
                  onClick={() => onTabChange("dealers")}
                  className="text-xs font-semibold"
                  style={{ color: "var(--accent-text)" }}
                >
                  All dealers →
                </button>
              }
            >
              <div className="space-y-3">
                {dealerList.slice(0, 4).map((d) => (
                  <div
                    key={d.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl p-3.5"
                    style={{
                      background: "var(--bg-surface-2)",
                      border: "1px solid var(--border-subtle)",
                    }}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <BuildingIcon className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--accent-text)" }} />
                        <span className="truncate text-xs font-bold" style={{ color: "var(--text-primary)" }}>
                          {d.customer.name}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px]" style={{ color: "var(--text-muted)" }}>
                        GSTIN: {d.customer.gstin ?? "Pending"} · Limit {formatInr(d.creditLimit)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={d.status} />
                      {d.status === "PENDING" && (
                        <button
                          type="button"
                          disabled={busyDealerId === d.id}
                          onClick={() => handleDealerTransition(d.id, "ACTIVE", "250000.00")}
                          className="rounded-lg px-2.5 py-1 text-[11px] font-semibold text-white disabled:opacity-50"
                          style={{ background: "var(--accent-primary)" }}
                        >
                          Approve
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>
        </div>
      )}

      {/* Dealers Tab */}
      {activeTab === "dealers" && (
        <SectionCard
          title="Authorized Dealer Network"
          subtitle="Manage partner approvals, suspensions, and credit limits"
          action={
            <div className="flex flex-wrap gap-1.5">
              {(["ALL", "ACTIVE", "PENDING", "SUSPENDED"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setDealerFilter(st)}
                  className="rounded-lg px-2.5 py-1 text-[11px] font-semibold"
                  style={{
                    background: dealerFilter === st ? "var(--accent-primary)" : "var(--bg-surface-2)",
                    color: dealerFilter === st ? "#ffffff" : "var(--text-secondary)",
                  }}
                >
                  {st === "ALL" ? "All" : formatEnumLabel(st)}
                </button>
              ))}
            </div>
          }
          noPadding
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border-subtle)", color: "var(--text-muted)" }}>
                  <th className="px-5 py-3.5 font-semibold">Partner</th>
                  <th className="px-5 py-3.5 font-semibold">GSTIN / Contact</th>
                  <th className="px-5 py-3.5 font-semibold">Credit Limit</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDealers.map((d) => (
                  <tr key={d.id} style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                    <td className="px-5 py-4">
                      <p className="font-semibold" style={{ color: "var(--text-primary)" }}>
                        {d.customer.name}
                      </p>
                      <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                        Joined {formatDate(d.createdAt)}
                      </p>
                    </td>
                    <td className="px-5 py-4" style={{ color: "var(--text-secondary)" }}>
                      <p>{d.customer.gstin ?? "No GSTIN"}</p>
                      <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                        {d.customer.phone ?? d.customer.email ?? "—"}
                      </p>
                    </td>
                    <td className="px-5 py-4 font-bold" style={{ color: "var(--text-primary)" }}>
                      {formatInr(d.creditLimit)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={d.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex gap-2">
                        {d.status !== "ACTIVE" && (
                          <button
                            type="button"
                            disabled={busyDealerId === d.id}
                            onClick={() => handleDealerTransition(d.id, "ACTIVE", "250000.00")}
                            className="rounded-lg px-2.5 py-1 text-[11px] font-semibold text-white disabled:opacity-50"
                            style={{ background: "var(--accent-primary)" }}
                          >
                            Activate
                          </button>
                        )}
                        {d.status !== "SUSPENDED" && (
                          <button
                            type="button"
                            disabled={busyDealerId === d.id}
                            onClick={() => handleDealerTransition(d.id, "SUSPENDED")}
                            className="rounded-lg px-2.5 py-1 text-[11px] font-semibold disabled:opacity-50"
                            style={{
                              background: "rgba(239, 68, 68, 0.12)",
                              color: "#ef4444",
                            }}
                          >
                            Suspend
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}

      {/* Inventory Tab */}
      {activeTab === "inventory" && (
        <SectionCard
          title="Low Stock & Out-of-Stock Alerts"
          subtitle={`${overview.stockAlerts.totalTrackedProducts} active tracked SKUs · ${overview.stockAlerts.totalUnitsInStock} total units on hand`}
          noPadding
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border-subtle)", color: "var(--text-muted)" }}>
                  <th className="px-5 py-3.5 font-semibold">SKU</th>
                  <th className="px-5 py-3.5 font-semibold">Product</th>
                  <th className="px-5 py-3.5 font-semibold">Category / Brand</th>
                  <th className="px-5 py-3.5 font-semibold">On Hand</th>
                  <th className="px-5 py-3.5 font-semibold">Reorder Level</th>
                  <th className="px-5 py-3.5 font-semibold">Severity</th>
                </tr>
              </thead>
              <tbody>
                {filteredAlerts.map((alert) => (
                  <tr key={alert.productId} style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                    <td className="px-5 py-4 font-bold" style={{ color: "var(--accent-text)" }}>
                      {alert.product.sku}
                    </td>
                    <td className="px-5 py-4 font-semibold" style={{ color: "var(--text-primary)" }}>
                      {alert.product.name}
                    </td>
                    <td className="px-5 py-4" style={{ color: "var(--text-secondary)" }}>
                      {alert.product.category?.name ?? "—"} · {alert.product.brand?.name ?? "—"}
                    </td>
                    <td className="px-5 py-4 font-bold" style={{ color: "var(--text-primary)" }}>
                      {alert.quantity}
                    </td>
                    <td className="px-5 py-4" style={{ color: "var(--text-secondary)" }}>
                      {alert.reorderLevel}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge
                        status={alert.quantity === 0 ? "URGENT" : "PENDING"}
                        label={alert.quantity === 0 ? "Out of Stock" : "Low Stock"}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}

      {/* Finance & Receivables Tab */}
      {activeTab === "finance" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <SectionCard title="Overdue Invoices" subtitle="Past-due receivables requiring follow-up" noPadding>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--border-subtle)", color: "var(--text-muted)" }}>
                    <th className="px-5 py-3 font-semibold">Invoice</th>
                    <th className="px-5 py-3 font-semibold">Party</th>
                    <th className="px-5 py-3 font-semibold">Due Date</th>
                    <th className="px-5 py-3 font-semibold">Balance Due</th>
                  </tr>
                </thead>
                <tbody>
                  {outstanding.overdueInvoices.map((inv) => (
                    <tr key={inv.id} style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                      <td className="px-5 py-3.5 font-semibold" style={{ color: "var(--text-primary)" }}>
                        {inv.invoiceNumber}
                      </td>
                      <td className="px-5 py-3.5" style={{ color: "var(--text-secondary)" }}>
                        {inv.customer.name}
                      </td>
                      <td className="px-5 py-3.5" style={{ color: "#ef4444" }}>
                        {formatDate(inv.dueDate)}
                      </td>
                      <td className="px-5 py-3.5 font-bold" style={{ color: "var(--text-primary)" }}>
                        {formatInr(inv.balanceDue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>

          <SectionCard title="Top Outstanding Accounts" subtitle="Net receivable balances by party" noPadding>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--border-subtle)", color: "var(--text-muted)" }}>
                    <th className="px-5 py-3 font-semibold">Customer / Dealer</th>
                    <th className="px-5 py-3 font-semibold">Invoiced</th>
                    <th className="px-5 py-3 font-semibold">Paid</th>
                    <th className="px-5 py-3 font-semibold">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {outstanding.customers.map((row) => (
                    <tr key={row.customer.id} style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                      <td className="px-5 py-3.5 font-semibold" style={{ color: "var(--text-primary)" }}>
                        {row.customer.name}
                      </td>
                      <td className="px-5 py-3.5" style={{ color: "var(--text-secondary)" }}>
                        {formatInr(row.totalInvoiced)}
                      </td>
                      <td className="px-5 py-3.5" style={{ color: "var(--status-text)" }}>
                        {formatInr(row.totalPaid)}
                      </td>
                      <td className="px-5 py-3.5 font-bold" style={{ color: "var(--text-primary)" }}>
                        {formatInr(row.outstandingBalance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </div>
      )}

      {/* Service Dispatch Tab */}
      {activeTab === "service" && (
        <SectionCard
          title="Installation, Repair & AMC Dispatch"
          subtitle={`${overview.businessStats.serviceRequests.openUrgentCount} urgent · ${overview.businessStats.serviceRequests.scheduled} scheduled`}
          noPadding
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border-subtle)", color: "var(--text-muted)" }}>
                  <th className="px-5 py-3.5 font-semibold">Ticket #</th>
                  <th className="px-5 py-3.5 font-semibold">Subject</th>
                  <th className="px-5 py-3.5 font-semibold">Type</th>
                  <th className="px-5 py-3.5 font-semibold">Priority</th>
                  <th className="px-5 py-3.5 font-semibold">Technician</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredServiceRequests.map((sr) => (
                  <tr key={sr.id} style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                    <td className="px-5 py-4 font-bold" style={{ color: "var(--accent-text)" }}>
                      {sr.requestNumber ?? "NEW"}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold" style={{ color: "var(--text-primary)" }}>
                        {sr.title}
                      </p>
                      {sr.customer && (
                        <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                          {sr.customer.name}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4" style={{ color: "var(--text-secondary)" }}>
                      {formatEnumLabel(sr.type)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={sr.priority} />
                    </td>
                    <td className="px-5 py-4" style={{ color: "var(--text-secondary)" }}>
                      {sr.assignedTo?.name ?? "Unassigned"}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={sr.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}
    </div>
  );
}
