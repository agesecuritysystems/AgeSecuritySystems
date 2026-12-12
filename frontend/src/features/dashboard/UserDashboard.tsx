import { useMemo, useState, type FormEvent } from "react";
import {
  ModalDialog,
  SectionCard,
  StatCard,
  StatusBadge,
  EmptyState,
} from "../../components/dashboard/DashboardPrimitives";
import {
  BuildingIcon,
  InvoiceIcon,
  OrdersIcon,
  PlusIcon,
  WrenchIcon,
} from "../../components/dashboard/DashboardIcons";
import { applyForDealer, createMyServiceRequest } from "../../lib/api";
import { getErrorMessage } from "../../lib/errors";
import { formatDate, formatEnumLabel, formatInr } from "../../lib/format";
import type {
  CustomerProfile,
  OutstandingSummary,
  PaymentRecord,
  Priority,
  SalesInvoice,
  SalesOrder,
  ServiceRequest,
  ServiceRequestType,
} from "../../types/dashboard";

interface UserDashboardProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  searchQuery: string;
  isLiveSession: boolean;
  customer: CustomerProfile;
  orders: SalesOrder[];
  invoices: SalesInvoice[];
  payments: PaymentRecord[];
  outstanding: OutstandingSummary;
  serviceRequests: ServiceRequest[];
  onRefresh: () => void;
}

export default function UserDashboard({
  activeTab,
  onTabChange,
  searchQuery,
  isLiveSession,
  customer,
  orders,
  invoices,
  payments,
  outstanding,
  serviceRequests,
  onRefresh,
}: UserDashboardProps) {
  const [localRequests, setLocalRequests] = useState<ServiceRequest[]>(serviceRequests);
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("ALL");
  const [ticketModalOpen, setTicketModalOpen] = useState(false);
  const [dealerModalOpen, setDealerModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Ticket form state
  const [srType, setSrType] = useState<ServiceRequestType>("MAINTENANCE");
  const [srPriority, setSrPriority] = useState<Priority>("NORMAL");
  const [srTitle, setSrTitle] = useState("");
  const [srDesc, setSrDesc] = useState("");
  const [srAddressId, setSrAddressId] = useState<string>(customer.addresses?.[0]?.id ?? "");

  // Dealer application state
  const [bizName, setBizName] = useState(customer.name);
  const [bizPhone, setBizPhone] = useState(customer.phone ?? "");
  const [bizGstin, setBizGstin] = useState(customer.gstin ?? "");

  // Keep local requests synced when live data changes
  const allRequests = isLiveSession ? serviceRequests : localRequests;

  const q = searchQuery.trim().toLowerCase();

  const filteredOrders = useMemo(() => {
    return orders.filter((ord) => {
      if (orderStatusFilter !== "ALL" && ord.status !== orderStatusFilter) return false;
      if (!q) return true;
      return (
        ord.orderNumber.toLowerCase().includes(q) ||
        ord.items.some((i) => i.productName.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q))
      );
    });
  }, [orders, orderStatusFilter, q]);

  const filteredInvoices = useMemo(() => {
    if (!q) return invoices;
    return invoices.filter(
      (inv) =>
        inv.invoiceNumber.toLowerCase().includes(q) ||
        (inv.notes ?? "").toLowerCase().includes(q),
    );
  }, [invoices, q]);

  const filteredRequests = useMemo(() => {
    if (!q) return allRequests;
    return allRequests.filter(
      (sr) =>
        sr.title.toLowerCase().includes(q) ||
        (sr.requestNumber ?? "").toLowerCase().includes(q) ||
        sr.type.toLowerCase().includes(q),
    );
  }, [allRequests, q]);

  const activeOrdersCount = orders.filter(
    (o) => o.status === "PENDING" || o.status === "CONFIRMED",
  ).length;
  const openTicketsCount = allRequests.filter(
    (r) => r.status !== "COMPLETED" && r.status !== "CANCELLED",
  ).length;
  const defaultAddress = customer.addresses?.find((a) => a.isDefault) ?? customer.addresses?.[0];

  const handleCreateTicket = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      if (isLiveSession) {
        await createMyServiceRequest({
          type: srType,
          priority: srPriority,
          title: srTitle.trim(),
          description: srDesc.trim() || null,
          addressId: srAddressId || null,
        });
        onRefresh();
      } else {
        const previewNew: ServiceRequest = {
          id: `srv-preview-${Date.now()}`,
          requestNumber: `SRV-2026-0${Math.floor(110 + Math.random() * 80)}`,
          customerId: customer.id,
          addressId: srAddressId || null,
          type: srType,
          priority: srPriority,
          status: "OPEN",
          title: srTitle.trim(),
          description: srDesc.trim() || null,
          scheduledAt: null,
          completedAt: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          assignedTo: null,
        };
        setLocalRequests((prev) => [previewNew, ...prev]);
      }
      setTicketModalOpen(false);
      setSrTitle("");
      setSrDesc("");
      setFeedback("Service request submitted successfully.");
    } catch (err) {
      setFeedback(getErrorMessage(err, "Could not submit service request."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleApplyDealer = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      if (isLiveSession) {
        await applyForDealer({
          customer: {
            type: "BUSINESS",
            name: bizName.trim(),
            phone: bizPhone.trim() || undefined,
            gstin: bizGstin.trim() || undefined,
          },
        });
        onRefresh();
      }
      setDealerModalOpen(false);
      setFeedback(
        isLiveSession
          ? "Dealer application submitted for admin verification."
          : "Preview: Dealer partner application submitted.",
      );
    } catch (err) {
      setFeedback(getErrorMessage(err, "Could not submit dealer application."));
    } finally {
      setSubmitting(false);
    }
  };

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

      {/* Welcome Strip */}
      <div
        className="relative overflow-hidden rounded-2xl p-6"
        style={{
          background:
            "linear-gradient(135deg, var(--accent-gradient-from), var(--accent-gradient-via), var(--accent-gradient-to))",
          border: "1px solid var(--accent-soft-border)",
        }}
      >
        <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider"
                style={{
                  background: "var(--accent-soft-bg)",
                  border: "1px solid var(--accent-soft-border)",
                  color: "var(--accent-text)",
                }}
              >
                {formatEnumLabel(customer.type)} Account
              </span>
              {defaultAddress && (
                <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
                  · {defaultAddress.city}, {defaultAddress.state}
                </span>
              )}
            </div>
            <h2 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl" style={{ color: "var(--text-primary)" }}>
              Welcome back, {customer.name}
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed sm:text-sm" style={{ color: "var(--text-secondary)" }}>
              Track your CCTV & security equipment orders, download GST invoices, and schedule installation or AMC visits.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setTicketModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white transition"
              style={{ background: "var(--accent-primary)" }}
            >
              <PlusIcon className="h-3.5 w-3.5" />
              Request Installation / AMC
            </button>
            {!customer.dealer && (
              <button
                type="button"
                onClick={() => setDealerModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition"
                style={{
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-mid)",
                  color: "var(--text-primary)",
                }}
              >
                <BuildingIcon className="h-3.5 w-3.5" />
                Become a Dealer
              </button>
            )}
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active Orders"
          value={String(activeOrdersCount)}
          sublabel={`${orders.length} total orders placed`}
          tone="accent"
          icon={<OrdersIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Balance Due"
          value={formatInr(outstanding.summary.netOutstandingBalance)}
          sublabel={`${outstanding.summary.openInvoiceCount} open invoice(s)`}
          badge={Number(outstanding.summary.overdueAmount) > 0 ? "Overdue" : "On Track"}
          tone={Number(outstanding.summary.overdueAmount) > 0 ? "danger" : "success"}
          icon={<InvoiceIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Service & AMC"
          value={String(openTicketsCount)}
          sublabel={`${allRequests.length} total service tickets`}
          tone={openTicketsCount > 0 ? "warning" : "neutral"}
          icon={<WrenchIcon className="h-5 w-5" />}
        />
        <StatCard
          label="Total Paid"
          value={formatInr(outstanding.summary.totalCompletedPayments)}
          sublabel={`${outstanding.summary.completedPaymentCount} completed payment(s)`}
          tone="success"
          icon={<BuildingIcon className="h-5 w-5" />}
        />
      </div>

      {/* Overview Tab */}
      {activeTab === "overview" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <SectionCard
            title="Recent Equipment Orders"
            subtitle="Latest hardware purchases & dispatch status"
            action={
              <button
                type="button"
                onClick={() => onTabChange("orders")}
                className="text-xs font-semibold"
                style={{ color: "var(--accent-text)" }}
              >
                View all →
              </button>
            }
          >
            {filteredOrders.length === 0 ? (
              <EmptyState
                title="No orders found"
                description="Your CCTV cameras, NVR systems, and security hardware orders will appear here."
              />
            ) : (
              <div className="space-y-3">
                {filteredOrders.slice(0, 4).map((ord) => (
                  <div
                    key={ord.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl p-4"
                    style={{
                      background: "var(--bg-surface-2)",
                      border: "1px solid var(--border-subtle)",
                    }}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                          {ord.orderNumber}
                        </span>
                        <StatusBadge status={ord.status} />
                      </div>
                      <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
                        {formatDate(ord.orderDate)} · {ord.items.length || 1} line item(s)
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>
                        {formatInr(ord.totalAmount)}
                      </p>
                      <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                        Incl. GST {formatInr(ord.taxAmount)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          <SectionCard
            title="Installation & AMC Visits"
            subtitle="Live field technician status & upcoming schedules"
            action={
              <button
                type="button"
                onClick={() => onTabChange("service")}
                className="text-xs font-semibold"
                style={{ color: "var(--accent-text)" }}
              >
                Manage tickets →
              </button>
            }
          >
            {filteredRequests.length === 0 ? (
              <EmptyState
                title="No active service tickets"
                description="Need a camera angle adjustment or AMC check? Raise a request anytime."
              />
            ) : (
              <div className="space-y-3">
                {filteredRequests.slice(0, 4).map((sr) => (
                  <div
                    key={sr.id}
                    className="rounded-xl p-4"
                    style={{
                      background: "var(--bg-surface-2)",
                      border: "1px solid var(--border-subtle)",
                    }}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold" style={{ color: "var(--accent-text)" }}>
                            {sr.requestNumber ?? "NEW"}
                          </span>
                          <StatusBadge status={sr.status} />
                          <StatusBadge status={sr.priority} />
                        </div>
                        <p className="mt-1.5 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                          {sr.title}
                        </p>
                      </div>
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs" style={{ color: "var(--text-secondary)" }}>
                      <span>
                        Technician: {sr.assignedTo ? sr.assignedTo.name : "Awaiting assignment"}
                      </span>
                      <span>
                        {sr.scheduledAt ? `Scheduled ${formatDate(sr.scheduledAt)}` : `Raised ${formatDate(sr.createdAt)}`}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>
      )}

      {/* Orders Tab */}
      {activeTab === "orders" && (
        <SectionCard
          title="Order History"
          subtitle="Track confirmation, fulfillment, and itemized GST breakdown"
          action={
            <div className="flex flex-wrap gap-1.5">
              {["ALL", "PENDING", "CONFIRMED", "FULFILLED", "CANCELLED"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setOrderStatusFilter(st)}
                  className="rounded-lg px-2.5 py-1 text-[11px] font-semibold transition"
                  style={{
                    background: orderStatusFilter === st ? "var(--accent-primary)" : "var(--bg-surface-2)",
                    color: orderStatusFilter === st ? "#ffffff" : "var(--text-secondary)",
                  }}
                >
                  {st === "ALL" ? "All" : formatEnumLabel(st)}
                </button>
              ))}
            </div>
          }
          noPadding
        >
          {filteredOrders.length === 0 ? (
            <div className="p-5">
              <EmptyState
                title="No matching orders"
                description="Try clearing the status filter or search query."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--border-subtle)", color: "var(--text-muted)" }}>
                    <th className="px-5 py-3.5 font-semibold">Order #</th>
                    <th className="px-5 py-3.5 font-semibold">Date</th>
                    <th className="px-5 py-3.5 font-semibold">Items</th>
                    <th className="px-5 py-3.5 font-semibold">GST</th>
                    <th className="px-5 py-3.5 font-semibold">Total</th>
                    <th className="px-5 py-3.5 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((ord) => (
                    <tr
                      key={ord.id}
                      style={{ borderBottom: "1px solid var(--border-subtle)" }}
                    >
                      <td className="px-5 py-4 font-semibold" style={{ color: "var(--text-primary)" }}>
                        {ord.orderNumber}
                      </td>
                      <td className="px-5 py-4" style={{ color: "var(--text-secondary)" }}>
                        {formatDate(ord.orderDate)}
                      </td>
                      <td className="px-5 py-4" style={{ color: "var(--text-secondary)" }}>
                        {ord.items.length > 0
                          ? ord.items.map((i) => `${i.productName} ×${i.quantity}`).join(", ")
                          : "Standard equipment order"}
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
          )}
        </SectionCard>
      )}

      {/* Invoices & Payments Tab */}
      {activeTab === "billing" && (
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <SectionCard title="GST Invoices" subtitle="Issued invoices and due dates" noPadding>
            {filteredInvoices.length === 0 ? (
              <div className="p-5">
                <EmptyState title="No invoices available" description="Invoices generated from orders will appear here." />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr style={{ borderBottom: "1px solid var(--border-subtle)", color: "var(--text-muted)" }}>
                      <th className="px-5 py-3.5 font-semibold">Invoice #</th>
                      <th className="px-5 py-3.5 font-semibold">Issued</th>
                      <th className="px-5 py-3.5 font-semibold">Due Date</th>
                      <th className="px-5 py-3.5 font-semibold">Amount</th>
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
            )}
          </SectionCard>

          <SectionCard title="Payment History" subtitle="Verified receipts & settlement references">
            {payments.length === 0 ? (
              <EmptyState title="No payments recorded" description="Completed UPI, bank, or card payments show here." />
            ) : (
              <div className="space-y-3">
                {payments.map((pay) => (
                  <div
                    key={pay.id}
                    className="flex items-center justify-between rounded-xl p-3.5"
                    style={{
                      background: "var(--bg-surface-2)",
                      border: "1px solid var(--border-subtle)",
                    }}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>
                          {formatInr(pay.amount)}
                        </span>
                        <StatusBadge status={pay.status} />
                      </div>
                      <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
                        {formatEnumLabel(pay.method)} · {formatDate(pay.paymentDate)}
                      </p>
                      {pay.reference && (
                        <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                          Ref: {pay.reference}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>
      )}

      {/* Service & AMC Tab */}
      {activeTab === "service" && (
        <SectionCard
          title="Service & AMC Requests"
          subtitle="Installation, repair, maintenance, and site inspections"
          action={
            <button
              type="button"
              onClick={() => setTicketModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white"
              style={{ background: "var(--accent-primary)" }}
            >
              <PlusIcon className="h-3.5 w-3.5" />
              New Ticket
            </button>
          }
        >
          {filteredRequests.length === 0 ? (
            <EmptyState
              title="No service requests yet"
              description="Submit an installation, repair, or AMC visit request."
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredRequests.map((sr) => (
                <div
                  key={sr.id}
                  className="rounded-xl p-4"
                  style={{
                    background: "var(--bg-surface-2)",
                    border: "1px solid var(--border-subtle)",
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold" style={{ color: "var(--accent-text)" }}>
                      {sr.requestNumber ?? "Pending ID"} · {formatEnumLabel(sr.type)}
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
                  <div
                    className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-3 text-[11px]"
                    style={{ borderTop: "1px solid var(--border-subtle)", color: "var(--text-muted)" }}
                  >
                    <span>Technician: {sr.assignedTo?.name ?? "Assigning soon"}</span>
                    <span>{sr.scheduledAt ? `Visit: ${formatDate(sr.scheduledAt)}` : formatDate(sr.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      )}

      {/* Profile & Addresses Tab */}
      {activeTab === "profile" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <SectionCard title="Customer Details" subtitle="Account identity & tax metadata">
            <dl className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
              <div>
                <dt style={{ color: "var(--text-muted)" }}>Customer Name</dt>
                <dd className="mt-1 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                  {customer.name}
                </dd>
              </div>
              <div>
                <dt style={{ color: "var(--text-muted)" }}>Account Type</dt>
                <dd className="mt-1 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                  {formatEnumLabel(customer.type)}
                </dd>
              </div>
              <div>
                <dt style={{ color: "var(--text-muted)" }}>Phone</dt>
                <dd className="mt-1 text-sm font-medium" style={{ color: "var(--text-secondary)" }}>
                  {customer.phone ?? "Not provided"}
                </dd>
              </div>
              <div>
                <dt style={{ color: "var(--text-muted)" }}>Email</dt>
                <dd className="mt-1 text-sm font-medium" style={{ color: "var(--text-secondary)" }}>
                  {customer.email ?? "Not provided"}
                </dd>
              </div>
              <div>
                <dt style={{ color: "var(--text-muted)" }}>GSTIN</dt>
                <dd className="mt-1 text-sm font-medium" style={{ color: "var(--text-secondary)" }}>
                  {customer.gstin ?? "N/A (Individual)"}
                </dd>
              </div>
            </dl>
          </SectionCard>

          <SectionCard title="Saved Site & Billing Addresses" subtitle="Registered service and delivery locations">
            {!customer.addresses || customer.addresses.length === 0 ? (
              <EmptyState title="No addresses saved" description="Add a service or delivery address for faster dispatch." />
            ) : (
              <div className="space-y-3">
                {customer.addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="rounded-xl p-4"
                    style={{
                      background: "var(--bg-surface-2)",
                      border: "1px solid var(--border-subtle)",
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold" style={{ color: "var(--text-primary)" }}>
                        {addr.label ?? formatEnumLabel(addr.type)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <StatusBadge status={addr.type} />
                        {addr.isDefault && <StatusBadge status="ACTIVE" label="Default" />}
                      </div>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                      {addr.line1}
                      {addr.line2 ? `, ${addr.line2}` : ""}
                      <br />
                      {addr.city}, {addr.state} — {addr.postalCode}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>
      )}

      {/* New Service Request Modal */}
      <ModalDialog
        open={ticketModalOpen}
        onClose={() => setTicketModalOpen(false)}
        title="Raise Service or AMC Request"
        subtitle="Schedule an AgeSecuritySystems technician for installation or support."
      >
        <form onSubmit={handleCreateTicket} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                Service Type
              </label>
              <select
                value={srType}
                onChange={(e) => setSrType(e.target.value as ServiceRequestType)}
                className="w-full rounded-xl px-3 py-2.5 text-xs outline-none"
                style={{
                  background: "var(--bg-surface-2)",
                  border: "1px solid var(--border-mid)",
                  color: "var(--text-primary)",
                }}
              >
                <option value="INSTALLATION">Installation</option>
                <option value="REPAIR">Repair</option>
                <option value="MAINTENANCE">Maintenance (AMC)</option>
                <option value="INSPECTION">Site Inspection</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                Priority
              </label>
              <select
                value={srPriority}
                onChange={(e) => setSrPriority(e.target.value as Priority)}
                className="w-full rounded-xl px-3 py-2.5 text-xs outline-none"
                style={{
                  background: "var(--bg-surface-2)",
                  border: "1px solid var(--border-mid)",
                  color: "var(--text-primary)",
                }}
              >
                <option value="LOW">Low</option>
                <option value="NORMAL">Normal</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
          </div>

          {customer.addresses && customer.addresses.length > 0 && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                Service Location
              </label>
              <select
                value={srAddressId}
                onChange={(e) => setSrAddressId(e.target.value)}
                className="w-full rounded-xl px-3 py-2.5 text-xs outline-none"
                style={{
                  background: "var(--bg-surface-2)",
                  border: "1px solid var(--border-mid)",
                  color: "var(--text-primary)",
                }}
              >
                {customer.addresses.map((addr) => (
                  <option key={addr.id} value={addr.id}>
                    {addr.label ?? addr.type} — {addr.line1}, {addr.city}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
              Summary Title
            </label>
            <input
              type="text"
              required
              minLength={3}
              value={srTitle}
              onChange={(e) => setSrTitle(e.target.value)}
              placeholder="e.g. NVR mobile app alert check or new camera mounting"
              className="w-full rounded-xl px-3.5 py-2.5 text-sm outline-none"
              style={{
                background: "var(--bg-surface-2)",
                border: "1px solid var(--border-mid)",
                color: "var(--text-primary)",
              }}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
              Details
            </label>
            <textarea
              rows={3}
              value={srDesc}
              onChange={(e) => setSrDesc(e.target.value)}
              placeholder="Describe the site location, camera count, or issue symptoms..."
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
              onClick={() => setTicketModalOpen(false)}
              className="rounded-xl px-4 py-2 text-xs font-semibold"
              style={{ background: "var(--bg-surface-2)", color: "var(--text-secondary)" }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl px-5 py-2 text-xs font-semibold text-white disabled:opacity-60"
              style={{ background: "var(--accent-primary)" }}
            >
              {submitting ? "Submitting..." : "Submit Request"}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Become a Dealer Modal */}
      <ModalDialog
        open={dealerModalOpen}
        onClose={() => setDealerModalOpen(false)}
        title="Apply for Authorized Dealer Account"
        subtitle="Unlock B2B wholesale pricing, credit terms, and bulk PoE/CCTV ordering."
      >
        <form onSubmit={handleApplyDealer} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
              Business / Firm Name
            </label>
            <input
              type="text"
              required
              value={bizName}
              onChange={(e) => setBizName(e.target.value)}
              className="w-full rounded-xl px-3.5 py-2.5 text-sm outline-none"
              style={{
                background: "var(--bg-surface-2)",
                border: "1px solid var(--border-mid)",
                color: "var(--text-primary)",
              }}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                Business Phone
              </label>
              <input
                type="text"
                value={bizPhone}
                onChange={(e) => setBizPhone(e.target.value)}
                placeholder="+91 98..."
                className="w-full rounded-xl px-3.5 py-2.5 text-sm outline-none"
                style={{
                  background: "var(--bg-surface-2)",
                  border: "1px solid var(--border-mid)",
                  color: "var(--text-primary)",
                }}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                GSTIN (Optional)
              </label>
              <input
                type="text"
                value={bizGstin}
                onChange={(e) => setBizGstin(e.target.value)}
                placeholder="27AABCA8921F1Z4"
                className="w-full rounded-xl px-3.5 py-2.5 text-sm uppercase outline-none"
                style={{
                  background: "var(--bg-surface-2)",
                  border: "1px solid var(--border-mid)",
                  color: "var(--text-primary)",
                }}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setDealerModalOpen(false)}
              className="rounded-xl px-4 py-2 text-xs font-semibold"
              style={{ background: "var(--bg-surface-2)", color: "var(--text-secondary)" }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl px-5 py-2 text-xs font-semibold text-white disabled:opacity-60"
              style={{ background: "var(--accent-primary)" }}
            >
              {submitting ? "Submitting..." : "Submit Application"}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
