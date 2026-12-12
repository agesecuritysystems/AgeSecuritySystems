import { useMemo, useState, type FormEvent } from "react";
import {
  CreditGauge,
  EmptyState,
  ModalDialog,
  SectionCard,
  StatCard,
  StatusBadge,
} from "../../components/dashboard/DashboardPrimitives";
import {
  BuildingIcon,
  InvoiceIcon,
  OrdersIcon,
  PlusIcon,
  TrendUpIcon,
  WrenchIcon,
} from "../../components/dashboard/DashboardIcons";
import { createMyOrder } from "../../lib/api";
import { getErrorMessage } from "../../lib/errors";
import { formatDate, formatEnumLabel, formatInr } from "../../lib/format";
import type {
  DealerRecord,
  OutstandingSummary,
  ProductItem,
  SalesInvoice,
  SalesOrder,
  ServiceRequest,
} from "../../types/dashboard";

interface DealerDashboardProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  searchQuery: string;
  isLiveSession: boolean;
  dealer: DealerRecord;
  orders: SalesOrder[];
  invoices: SalesInvoice[];
  outstanding: OutstandingSummary;
  serviceRequests: ServiceRequest[];
  products: ProductItem[];
  onRefresh: () => void;
}

export default function DealerDashboard({
  activeTab,
  onTabChange,
  searchQuery,
  isLiveSession,
  dealer,
  orders,
  invoices,
  outstanding,
  serviceRequests,
  products,
  onRefresh,
}: DealerDashboardProps) {
  const [localOrders, setLocalOrders] = useState<SalesOrder[]>(orders);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [cart, setCart] = useState<Record<string, number>>(() => {
    const first = products[0];
    return first ? { [first.id]: 10 } : {};
  });
  const [orderNotes, setOrderNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const activeOrdersList = isLiveSession ? orders : localOrders;
  const q = searchQuery.trim().toLowerCase();

  const creditLimitNum = Number(dealer.creditLimit) || 0;
  const usedCreditNum = Number(outstanding.summary.netOutstandingBalance) || 0;
  const availableCredit = Math.max(creditLimitNum - usedCreditNum, 0);

  const filteredOrders = useMemo(() => {
    return activeOrdersList.filter((ord) => {
      if (statusFilter !== "ALL" && ord.status !== statusFilter) return false;
      if (!q) return true;
      return (
        ord.orderNumber.toLowerCase().includes(q) ||
        (ord.notes ?? "").toLowerCase().includes(q) ||
        ord.items.some((i) => i.productName.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q))
      );
    });
  }, [activeOrdersList, statusFilter, q]);

  const filteredInvoices = useMemo(() => {
    if (!q) return invoices;
    return invoices.filter(
      (inv) =>
        inv.invoiceNumber.toLowerCase().includes(q) ||
        (inv.notes ?? "").toLowerCase().includes(q),
    );
  }, [invoices, q]);

  const filteredProducts = useMemo(() => {
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.brand?.name ?? "").toLowerCase().includes(q),
    );
  }, [products, q]);

  const cartLines = useMemo(() => {
    return products
      .filter((p) => (cart[p.id] ?? 0) > 0)
      .map((p) => {
        const qty = cart[p.id] ?? 0;
        const unit = Number(p.sellingPrice) || 0;
        const gst = Number(p.gstRate) || 18;
        const base = unit * qty;
        const tax = (base * gst) / 100;
        return {
          product: p,
          quantity: qty,
          base,
          tax,
          total: base + tax,
        };
      });
  }, [cart, products]);

  const cartTotals = useMemo(() => {
    return cartLines.reduce(
      (acc, l) => ({
        subtotal: acc.subtotal + l.base,
        tax: acc.tax + l.tax,
        total: acc.total + l.total,
      }),
      { subtotal: 0, tax: 0, total: 0 },
    );
  }, [cartLines]);

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prev) => {
      const next = Math.max((prev[productId] ?? 0) + delta, 0);
      return { ...prev, [productId]: next };
    });
  };

  const handlePlaceBulkOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (cartLines.length === 0) return;

    setSubmitting(true);
    setFeedback(null);
    try {
      if (isLiveSession) {
        await createMyOrder({
          status: "PENDING",
          notes: orderNotes.trim() || null,
          items: cartLines.map((l) => ({
            productId: l.product.id,
            quantity: l.quantity,
          })),
        });
        onRefresh();
      } else {
        const previewOrd: SalesOrder = {
          id: `ord-dlr-${Date.now()}`,
          orderNumber: `ORD-2026-0${Math.floor(200 + Math.random() * 90)}`,
          customerId: dealer.customerId,
          status: "PENDING",
          orderDate: new Date().toISOString(),
          subtotal: cartTotals.subtotal.toFixed(2),
          discountAmount: "0.00",
          taxAmount: cartTotals.tax.toFixed(2),
          totalAmount: cartTotals.total.toFixed(2),
          notes: orderNotes.trim() || "Dealer portal bulk order",
          items: cartLines.map((l, idx) => ({
            id: `doi-new-${idx}`,
            orderId: "new",
            productId: l.product.id,
            productName: l.product.name,
            sku: l.product.sku,
            quantity: l.quantity,
            unitPrice: l.product.sellingPrice,
            gstRate: l.product.gstRate,
            lineTotal: l.total.toFixed(2),
          })),
        };
        setLocalOrders((prev) => [previewOrd, ...prev]);
      }
      setOrderModalOpen(false);
      setOrderNotes("");
      setFeedback("Bulk dealer order submitted for dispatch confirmation.");
    } catch (err) {
      setFeedback(getErrorMessage(err, "Could not create bulk order."));
    } finally {
      setSubmitting(false);
    }
  };

  const totalVolume = activeOrdersList
    .filter((o) => o.status !== "CANCELLED")
    .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);

  const pendingDispatchCount = activeOrdersList.filter(
    (o) => o.status === "PENDING" || o.status === "CONFIRMED",
  ).length;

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

      {/* Partner Header + Credit Gauge */}
      <div
        className="rounded-2xl p-6"
        style={{
          background:
            "linear-gradient(135deg, var(--accent-gradient-from), var(--accent-gradient-via), var(--accent-gradient-to))",
          border: "1px solid var(--accent-soft-border)",
        }}
      >
        <div className="grid items-center gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={dealer.status} label={`Dealer: ${formatEnumLabel(dealer.status)}`} />
              {dealer.customer.gstin && (
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  style={{
                    background: "var(--bg-surface)",
                    border: "1px solid var(--border-mid)",
                    color: "var(--text-secondary)",
                  }}
                >
                  GSTIN: {dealer.customer.gstin}
                </span>
              )}
            </div>
            <h2 className="mt-2.5 text-xl font-bold tracking-tight sm:text-2xl" style={{ color: "var(--text-primary)" }}>
              {dealer.customer.name}
            </h2>
            <p className="mt-1 text-xs leading-relaxed sm:text-sm" style={{ color: "var(--text-secondary)" }}>
              Manage bulk CCTV & PoE procurement, track B2B GST ledger balances, and coordinate RMA warranty replacements.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setOrderModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white transition"
                style={{ background: "var(--accent-primary)" }}
              >
                <PlusIcon className="h-3.5 w-3.5" />
                New Bulk Order ({cartLines.reduce((s, l) => s + l.quantity, 0)} units)
              </button>
              <button
                type="button"
                onClick={() => onTabChange("ledger")}
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition"
                style={{
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-mid)",
                  color: "var(--text-primary)",
                }}
              >
                View GST Ledger
              </button>
            </div>
          </div>

          <CreditGauge creditLimit={creditLimitNum} usedAmount={usedCreditNum} />
        </div>
      </div>

      {/* Dealer KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Available Credit"
          value={formatInr(availableCredit)}
          sublabel={`Sanctioned limit ${formatInr(creditLimitNum)}`}
          tone="success"
          icon={<BuildingIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Order Volume"
          value={formatInr(totalVolume)}
          sublabel={`${activeOrdersList.length} partner orders`}
          tone="accent"
          icon={<TrendUpIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Pending Dispatch"
          value={String(pendingDispatchCount)}
          sublabel="Orders awaiting shipment"
          tone="warning"
          icon={<OrdersIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Open Balance Due"
          value={formatInr(outstanding.summary.totalInvoiceBalanceDue)}
          sublabel={
            Number(outstanding.summary.overdueAmount) > 0
              ? `Overdue: ${formatInr(outstanding.summary.overdueAmount)}`
              : "No overdue invoices"
          }
          badge={Number(outstanding.summary.overdueAmount) > 0 ? "Action Needed" : "Healthy"}
          tone={Number(outstanding.summary.overdueAmount) > 0 ? "danger" : "success"}
          icon={<InvoiceIcon className="h-5 w-5" />}
        />
      </div>

      {/* Overview Tab */}
      {activeTab === "overview" && (
        <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
          <SectionCard
            title="Quick Wholesale Reorder Catalog"
            subtitle="Add active SKUs directly to your next B2B purchase order"
            action={
              <button
                type="button"
                onClick={() => setOrderModalOpen(true)}
                className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white"
                style={{ background: "var(--accent-primary)" }}
              >
                Review Order ({cartLines.length})
              </button>
            }
          >
            <div className="space-y-3">
              {filteredProducts.slice(0, 5).map((product) => {
                const qty = cart[product.id] ?? 0;
                return (
                  <div
                    key={product.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl p-3.5"
                    style={{
                      background: "var(--bg-surface-2)",
                      border: "1px solid var(--border-subtle)",
                    }}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: "var(--accent-text)" }}>
                          {product.sku}
                        </span>
                        {product.brand && (
                          <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                            · {product.brand.name}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 truncate text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                        {product.name}
                      </p>
                      <p className="mt-0.5 text-xs" style={{ color: "var(--text-secondary)" }}>
                        {formatInr(product.sellingPrice)} <span style={{ color: "var(--text-muted)" }}>+ {product.gstRate}% GST</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateCartQty(product.id, -5)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold"
                        style={{
                          background: "var(--bg-surface)",
                          border: "1px solid var(--border-mid)",
                          color: "var(--text-primary)",
                        }}
                        aria-label={`Decrease quantity for ${product.name}`}
                      >
                        -5
                      </button>
                      <span
                        className="w-10 text-center text-xs font-bold"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(product.id, 5)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold text-white"
                        style={{ background: "var(--accent-primary)" }}
                        aria-label={`Increase quantity for ${product.name}`}
                      >
                        +5
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </SectionCard>

          <div className="space-y-6">
            <SectionCard
              title="Open Invoices & Settlement"
              subtitle="Credit cycle tracking with overdue alerts"
              action={
                <button
                  type="button"
                  onClick={() => onTabChange("ledger")}
                  className="text-xs font-semibold"
                  style={{ color: "var(--accent-text)" }}
                >
                  Full ledger →
                </button>
              }
            >
              {outstanding.openInvoices.length === 0 ? (
                <EmptyState
                  title="All invoices settled"
                  description="Your partner account currently has zero unpaid invoices."
                />
              ) : (
                <div className="space-y-3">
                  {outstanding.openInvoices.map((inv) => (
                    <div
                      key={inv.id}
                      className="flex items-center justify-between gap-3 rounded-xl p-3.5"
                      style={{
                        background: "var(--bg-surface-2)",
                        border: inv.isOverdue
                          ? "1px solid rgba(239, 68, 68, 0.35)"
                          : "1px solid var(--border-subtle)",
                      }}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                            {inv.invoiceNumber}
                          </span>
                          <StatusBadge status={inv.isOverdue ? "OVERDUE" : inv.status} />
                        </div>
                        <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
                          Due {formatDate(inv.dueDate)} · Paid {formatInr(inv.paidAmount)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>
                          {formatInr(inv.balanceDue)}
                        </p>
                        <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                          of {formatInr(inv.totalAmount)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </SectionCard>

            <SectionCard
              title="Recent Wholesale Orders"
              action={
                <button
                  type="button"
                  onClick={() => onTabChange("orders")}
                  className="text-xs font-semibold"
                  style={{ color: "var(--accent-text)" }}
                >
                  All orders →
                </button>
              }
            >
              <div className="space-y-2.5">
                {activeOrdersList.slice(0, 3).map((ord) => (
                  <div
                    key={ord.id}
                    className="flex items-center justify-between rounded-xl px-3.5 py-3"
                    style={{
                      background: "var(--bg-surface-2)",
                      border: "1px solid var(--border-subtle)",
                    }}
                  >
                    <div>
                      <span className="text-xs font-bold" style={{ color: "var(--text-primary)" }}>
                        {ord.orderNumber}
                      </span>
                      <span className="ml-2 text-[11px]" style={{ color: "var(--text-muted)" }}>
                        {formatDate(ord.orderDate)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-bold" style={{ color: "var(--text-primary)" }}>
                        {formatInr(ord.totalAmount)}
                      </span>
                      <StatusBadge status={ord.status} />
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>
        </div>
      )}

      {/* Bulk Orders Tab */}
      {activeTab === "orders" && (
        <SectionCard
          title="Dealer Bulk Orders"
          subtitle="Track B2B dispatch status and GST tax breakdown"
          action={
            <div className="flex flex-wrap gap-1.5">
              {["ALL", "DRAFT", "PENDING", "CONFIRMED", "FULFILLED"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className="rounded-lg px-2.5 py-1 text-[11px] font-semibold"
                  style={{
                    background: statusFilter === st ? "var(--accent-primary)" : "var(--bg-surface-2)",
                    color: statusFilter === st ? "#ffffff" : "var(--text-secondary)",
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
                  <th className="px-5 py-3.5 font-semibold">Order #</th>
                  <th className="px-5 py-3.5 font-semibold">Order Date</th>
                  <th className="px-5 py-3.5 font-semibold">Notes</th>
                  <th className="px-5 py-3.5 font-semibold">Subtotal</th>
                  <th className="px-5 py-3.5 font-semibold">GST</th>
                  <th className="px-5 py-3.5 font-semibold">Total</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((ord) => (
                  <tr key={ord.id} style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                    <td className="px-5 py-4 font-semibold" style={{ color: "var(--text-primary)" }}>
                      {ord.orderNumber}
                    </td>
                    <td className="px-5 py-4" style={{ color: "var(--text-secondary)" }}>
                      {formatDate(ord.orderDate)}
                    </td>
                    <td className="max-w-xs truncate px-5 py-4" style={{ color: "var(--text-secondary)" }}>
                      {ord.notes ?? "—"}
                    </td>
                    <td className="px-5 py-4" style={{ color: "var(--text-secondary)" }}>
                      {formatInr(ord.subtotal)}
                    </td>
                    <td className="px-5 py-4" style={{ color: "var(--text-secondary)" }}>
                      {formatInr(ord.taxAmount)}
                    </td>
                    <td className="px-5 py-4 font-bold" style={{ color: "var(--text-primary)" }}>
                      {formatInr(ord.totalAmount)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={ord.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}

      {/* Ledger & GST Invoices Tab */}
      {activeTab === "ledger" && (
        <SectionCard title="GST Invoices & Credit Ledger" subtitle="Partner billing statements and tax totals" noPadding>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border-subtle)", color: "var(--text-muted)" }}>
                  <th className="px-5 py-3.5 font-semibold">Invoice #</th>
                  <th className="px-5 py-3.5 font-semibold">Issue Date</th>
                  <th className="px-5 py-3.5 font-semibold">Due Date</th>
                  <th className="px-5 py-3.5 font-semibold">Subtotal</th>
                  <th className="px-5 py-3.5 font-semibold">GST</th>
                  <th className="px-5 py-3.5 font-semibold">Invoice Total</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((inv) => (
                  <tr key={inv.id} style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                    <td className="px-5 py-4 font-semibold" style={{ color: "var(--text-primary)" }}>
                      {inv.invoiceNumber}
                    </td>
                    <td className="px-5 py-4" style={{ color: "var(--text-secondary)" }}>
                      {formatDate(inv.issueDate)}
                    </td>
                    <td className="px-5 py-4" style={{ color: "var(--text-secondary)" }}>
                      {formatDate(inv.dueDate)}
                    </td>
                    <td className="px-5 py-4" style={{ color: "var(--text-secondary)" }}>
                      {formatInr(inv.subtotal)}
                    </td>
                    <td className="px-5 py-4" style={{ color: "var(--text-secondary)" }}>
                      {formatInr(inv.taxAmount)}
                    </td>
                    <td className="px-5 py-4 font-bold" style={{ color: "var(--text-primary)" }}>
                      {formatInr(inv.totalAmount)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={inv.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}

      {/* Support & RMA Tab */}
      {activeTab === "support" && (
        <SectionCard title="Dealer Support, Site Surveys & RMA" subtitle="Priority partner engineering & warranty queue">
          {serviceRequests.length === 0 ? (
            <EmptyState title="No RMA or support tickets" description="All partner service requests are cleared." />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {serviceRequests.map((sr) => (
                <div
                  key={sr.id}
                  className="rounded-xl p-4"
                  style={{
                    background: "var(--bg-surface-2)",
                    border: "1px solid var(--border-subtle)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold" style={{ color: "var(--accent-text)" }}>
                      <WrenchIcon className="h-3.5 w-3.5" />
                      {sr.requestNumber ?? "RMA"}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <StatusBadge status={sr.priority} />
                      <StatusBadge status={sr.status} />
                    </div>
                  </div>
                  <h4 className="mt-2.5 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                    {sr.title}
                  </h4>
                  {sr.description && (
                    <p className="mt-1.5 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                      {sr.description}
                    </p>
                  )}
                  <div className="mt-3 flex items-center justify-between text-[11px]" style={{ color: "var(--text-muted)" }}>
                    <span>Engineer: {sr.assignedTo?.name ?? "Unassigned"}</span>
                    <span>{sr.scheduledAt ? `Visit ${formatDate(sr.scheduledAt)}` : formatDate(sr.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      )}

      {/* Partner Profile Tab */}
      {activeTab === "partner" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <SectionCard title="Registered Business & Tax Profile" subtitle="Verified partner record">
            <dl className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
              <div>
                <dt style={{ color: "var(--text-muted)" }}>Legal Name</dt>
                <dd className="mt-1 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                  {dealer.customer.name}
                </dd>
              </div>
              <div>
                <dt style={{ color: "var(--text-muted)" }}>Dealer Status</dt>
                <dd className="mt-1">
                  <StatusBadge status={dealer.status} />
                </dd>
              </div>
              <div>
                <dt style={{ color: "var(--text-muted)" }}>GSTIN</dt>
                <dd className="mt-1 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                  {dealer.customer.gstin ?? "Not submitted"}
                </dd>
              </div>
              <div>
                <dt style={{ color: "var(--text-muted)" }}>PAN</dt>
                <dd className="mt-1 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                  {dealer.customer.pan ?? "Not submitted"}
                </dd>
              </div>
              <div>
                <dt style={{ color: "var(--text-muted)" }}>Credit Limit</dt>
                <dd className="mt-1 text-sm font-bold" style={{ color: "var(--status-text)" }}>
                  {formatInr(dealer.creditLimit)}
                </dd>
              </div>
              <div>
                <dt style={{ color: "var(--text-muted)" }}>Primary Email</dt>
                <dd className="mt-1 text-sm font-medium" style={{ color: "var(--text-secondary)" }}>
                  {dealer.customer.email ?? "—"}
                </dd>
              </div>
            </dl>
          </SectionCard>

          <SectionCard title="Contacts & Warehouse Locations" subtitle="Authorized billing & logistics contacts">
            <div className="space-y-3">
              {dealer.customer.contacts?.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-xl p-3.5"
                  style={{
                    background: "var(--bg-surface-2)",
                    border: "1px solid var(--border-subtle)",
                  }}
                >
                  <div>
                    <p className="text-xs font-bold" style={{ color: "var(--text-primary)" }}>
                      {c.name}
                    </p>
                    <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                      {c.email ?? c.phone ?? "—"}
                    </p>
                  </div>
                  <StatusBadge status="CONFIRMED" label={formatEnumLabel(c.role)} />
                </div>
              ))}
              {dealer.customer.addresses?.map((addr) => (
                <div
                  key={addr.id}
                  className="rounded-xl p-3.5"
                  style={{
                    background: "var(--bg-surface-2)",
                    border: "1px solid var(--border-subtle)",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold" style={{ color: "var(--text-primary)" }}>
                      {addr.label ?? formatEnumLabel(addr.type)}
                    </span>
                    <StatusBadge status={addr.type} />
                  </div>
                  <p className="mt-1.5 text-xs" style={{ color: "var(--text-secondary)" }}>
                    {addr.line1}, {addr.city}, {addr.state} — {addr.postalCode}
                  </p>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      )}

      {/* Bulk Order Modal */}
      <ModalDialog
        open={orderModalOpen}
        onClose={() => setOrderModalOpen(false)}
        title="Review & Place Dealer Bulk Order"
        subtitle="Quantities will be reserved against your B2B partner credit limit."
      >
        <form onSubmit={handlePlaceBulkOrder} className="space-y-4">
          {cartLines.length === 0 ? (
            <EmptyState
              title="Your bulk order is empty"
              description="Use the +5 buttons in the Quick Wholesale Reorder Catalog to add items."
            />
          ) : (
            <div className="space-y-2.5">
              {cartLines.map((line) => (
                <div
                  key={line.product.id}
                  className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs"
                  style={{
                    background: "var(--bg-surface-2)",
                    border: "1px solid var(--border-subtle)",
                  }}
                >
                  <div>
                    <p className="font-semibold" style={{ color: "var(--text-primary)" }}>
                      {line.product.name}
                    </p>
                    <p style={{ color: "var(--text-muted)" }}>
                      {line.quantity} × {formatInr(line.product.sellingPrice)} (+{line.product.gstRate}% GST)
                    </p>
                  </div>
                  <span className="font-bold" style={{ color: "var(--text-primary)" }}>
                    {formatInr(line.total)}
                  </span>
                </div>
              ))}

              <div
                className="space-y-1.5 rounded-xl p-3.5 text-xs"
                style={{
                  background: "var(--accent-soft-bg)",
                  border: "1px solid var(--accent-soft-border)",
                }}
              >
                <div className="flex justify-between" style={{ color: "var(--text-secondary)" }}>
                  <span>Taxable Subtotal</span>
                  <span>{formatInr(cartTotals.subtotal)}</span>
                </div>
                <div className="flex justify-between" style={{ color: "var(--text-secondary)" }}>
                  <span>Estimated GST</span>
                  <span>{formatInr(cartTotals.tax)}</span>
                </div>
                <div className="flex justify-between pt-1.5 text-sm font-bold" style={{ color: "var(--text-primary)" }}>
                  <span>Order Total</span>
                  <span>{formatInr(cartTotals.total)}</span>
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
              Dispatch / Project Notes
            </label>
            <textarea
              rows={2}
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
              placeholder="Warehouse gate instructions, transport preference, or site PO reference..."
              className="w-full rounded-xl px-3.5 py-2.5 text-sm outline-none"
              style={{
                background: "var(--bg-surface-2)",
                border: "1px solid var(--border-mid)",
                color: "var(--text-primary)",
              }}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setOrderModalOpen(false)}
              className="rounded-xl px-4 py-2 text-xs font-semibold"
              style={{ background: "var(--bg-surface-2)", color: "var(--text-secondary)" }}
            >
              Close
            </button>
            <button
              type="submit"
              disabled={submitting || cartLines.length === 0}
              className="rounded-xl px-5 py-2 text-xs font-semibold text-white disabled:opacity-50"
              style={{ background: "var(--accent-primary)" }}
            >
              {submitting ? "Placing Order..." : "Confirm Bulk Order"}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
