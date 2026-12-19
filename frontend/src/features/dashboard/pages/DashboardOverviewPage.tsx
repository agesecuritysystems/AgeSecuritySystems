// Dashboard Overview page.
// Zero demo data — displays clean awaiting-API states until live endpoints are connected.

import { Link } from "react-router-dom";

import { useUserProfile } from "../../user/hooks/useUserProfile";
import DashboardEmptyPanel from "../components/DashboardEmptyPanel";
import {
  AlertTriangleIcon,
  BuildingIcon,
  InvoiceIcon,
  OrdersIcon,
  RefreshIcon,
  ShieldUserIcon,
  TrendUpIcon,
  UsersIcon,
  WalletIcon,
  WrenchIcon,
} from "../components/DashboardIcons";
import DashboardSectionCard from "../components/DashboardSectionCard";
import DashboardStatCard from "../components/DashboardStatCard";
import DashboardStatusBadge from "../components/DashboardStatusBadge";
import { useDashboard } from "../hooks/useDashboard";

export default function DashboardOverviewPage() {
  const { profile, primaryRole, isAdmin, isStaff, roles } = useUserProfile();
  const { overview, salesAnalytics, isLoading, error, loadDashboardData } =
    useDashboard();

  const hasOperationsAccess = isAdmin || isStaff;

  return (
    <div className="space-y-6">
      {/* Welcome / header strip */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800/80 bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950/35 p-6 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">
              Age Security Systems
            </span>
            <DashboardStatusBadge value={primaryRole} />
          </div>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">
            Welcome{profile?.name ? `, ${profile.name}` : ""}
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            {hasOperationsAccess
              ? "Live operations console ready for API integration. No demo data is shown."
              : "Your customer portal is ready. Live orders, invoices, and service requests will appear here once connected."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {hasOperationsAccess && (
            <button
              type="button"
              onClick={() => void loadDashboardData()}
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-50"
            >
              <RefreshIcon
                className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
              />
              {isLoading ? "Loading..." : "Load Live Data"}
            </button>
          )}

          {isAdmin && (
            <Link
              to="/dashboard/users"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
            >
              <ShieldUserIcon className="h-4 w-4" />
              Manage Roles
            </Link>
          )}
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200"
        >
          {error}
        </div>
      )}

      {/* KPI cards — show real API values only, otherwise clean "—" placeholder */}
      {hasOperationsAccess ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardStatCard
            label="Gross Sales"
            value={overview ? `₹${overview.sales.totalSalesAmount}` : "—"}
            hint={
              overview
                ? `${overview.sales.invoiceCount} issued invoices`
                : "Awaiting dashboard API"
            }
            tone="blue"
            icon={<TrendUpIcon className="h-5 w-5" />}
            isLoading={isLoading}
          />
          <DashboardStatCard
            label="Total Orders"
            value={overview ? String(overview.orders.totalOrders) : "—"}
            hint={
              overview
                ? `Active value ₹${overview.orders.activeOrderValue}`
                : "Awaiting dashboard API"
            }
            tone="emerald"
            icon={<OrdersIcon className="h-5 w-5" />}
            isLoading={isLoading}
          />
          <DashboardStatCard
            label="Low Stock Alerts"
            value={
              overview ? String(overview.stockAlerts.lowStockCount) : "—"
            }
            hint={
              overview
                ? `${overview.stockAlerts.outOfStockCount} out of stock`
                : "Awaiting inventory API"
            }
            tone="amber"
            icon={<AlertTriangleIcon className="h-5 w-5" />}
            isLoading={isLoading}
          />
          <DashboardStatCard
            label="Outstanding Due"
            value={
              overview ? `₹${overview.payments.totalInvoiceBalanceDue}` : "—"
            }
            hint={
              overview
                ? `${overview.payments.overdueInvoicesCount} overdue invoices`
                : "Awaiting payments API"
            }
            tone="rose"
            icon={<WalletIcon className="h-5 w-5" />}
            isLoading={isLoading}
          />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardStatCard
            label="My Orders"
            value="—"
            hint="Awaiting orders API"
            tone="blue"
            icon={<OrdersIcon className="h-5 w-5" />}
          />
          <DashboardStatCard
            label="Invoices & Dues"
            value="—"
            hint="Awaiting invoices API"
            tone="emerald"
            icon={<InvoiceIcon className="h-5 w-5" />}
          />
          <DashboardStatCard
            label="Service & AMC"
            value="—"
            hint="Awaiting service requests API"
            tone="amber"
            icon={<WrenchIcon className="h-5 w-5" />}
          />
          <DashboardStatCard
            label="Assigned Roles"
            value={String(roles.length)}
            hint="Controlled by administrator"
            tone="slate"
            icon={<ShieldUserIcon className="h-5 w-5" />}
          />
        </div>
      )}

      {/* Main grid panels — strictly zero demo data */}
      {hasOperationsAccess ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <DashboardSectionCard
            title="Monthly Sales Trend"
            subtitle="Gross sales and GST breakdown from issued invoices"
            className="lg:col-span-2"
          >
            {salesAnalytics && salesAnalytics.monthlyTrend.length > 0 ? (
              <div className="space-y-3">
                {salesAnalytics.monthlyTrend.map((point) => (
                  <div
                    key={point.month}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-white">{point.month}</p>
                      <p className="text-xs text-slate-400">
                        {point.invoiceCount} invoices
                      </p>
                    </div>
                    <div className="text-right tabular-nums">
                      <p className="font-semibold text-white">
                        ₹{point.totalSales}
                      </p>
                      <p className="text-xs text-slate-400">
                        GST ₹{point.totalTax}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <DashboardEmptyPanel
                title="No sales analytics loaded"
                description="Connect or load the live sales analytics endpoint to populate revenue trends and GST totals."
                endpointHint="GET /api/v1/dashboard/sales"
              />
            )}
          </DashboardSectionCard>

          <DashboardSectionCard
            title="Business Directory"
            subtitle="Live counts across customers, dealers, and service"
          >
            {overview ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3">
                  <span className="inline-flex items-center gap-2 text-sm text-slate-300">
                    <UsersIcon className="h-4 w-4 text-blue-400" />
                    Customers
                  </span>
                  <span className="text-sm font-bold text-white tabular-nums">
                    {overview.businessStats.customers.total}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3">
                  <span className="inline-flex items-center gap-2 text-sm text-slate-300">
                    <BuildingIcon className="h-4 w-4 text-amber-400" />
                    Dealers
                  </span>
                  <span className="text-sm font-bold text-white tabular-nums">
                    {overview.businessStats.dealers.total}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3">
                  <span className="inline-flex items-center gap-2 text-sm text-slate-300">
                    <WrenchIcon className="h-4 w-4 text-emerald-400" />
                    Service Requests
                  </span>
                  <span className="text-sm font-bold text-white tabular-nums">
                    {overview.businessStats.serviceRequests.total}
                  </span>
                </div>
              </div>
            ) : (
              <DashboardEmptyPanel
                title="No summary loaded"
                description="Live customer, dealer, product, and service counts will display here once loaded."
                endpointHint="GET /api/v1/dashboard/overview"
              />
            )}
          </DashboardSectionCard>

          <DashboardSectionCard
            title="Recent Sales Orders"
            subtitle="Latest customer and dealer orders"
            className="lg:col-span-2"
            noPadding={Boolean(
              overview && overview.orders.recentOrders.length > 0,
            )}
          >
            {overview && overview.orders.recentOrders.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Order</th>
                      <th className="px-5 py-3 font-semibold">Customer</th>
                      <th className="px-5 py-3 font-semibold">Status</th>
                      <th className="px-5 py-3 text-right font-semibold">
                        Amount
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {overview.orders.recentOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-slate-800/30">
                        <td className="px-5 py-3 font-medium text-white">
                          {order.orderNumber}
                        </td>
                        <td className="px-5 py-3 text-slate-300">
                          {order.customer.name}
                        </td>
                        <td className="px-5 py-3">
                          <DashboardStatusBadge value={order.status} />
                        </td>
                        <td className="px-5 py-3 text-right font-semibold text-white tabular-nums">
                          ₹{order.totalAmount}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <DashboardEmptyPanel
                title="No orders to display"
                description="Live sales orders from the backend will appear in this table with status and GST totals."
                endpointHint="GET /api/v1/orders"
              />
            )}
          </DashboardSectionCard>

          <DashboardSectionCard
            title="Inventory Alerts"
            subtitle="Products at or below reorder level"
          >
            {overview && overview.stockAlerts.alerts.length > 0 ? (
              <div className="space-y-3">
                {overview.stockAlerts.alerts.map((alert) => (
                  <div
                    key={alert.productId}
                    className="rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3"
                  >
                    <p className="truncate text-sm font-semibold text-white">
                      {alert.product.name}
                    </p>
                    <div className="mt-1 flex items-center justify-between text-xs text-slate-400">
                      <span>SKU: {alert.product.sku}</span>
                      <span className="font-semibold text-amber-300 tabular-nums">
                        {alert.quantity} / {alert.reorderLevel}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <DashboardEmptyPanel
                title="No stock alerts loaded"
                description="Low-stock and out-of-stock equipment warnings will appear here once connected."
                endpointHint="GET /api/v1/dashboard/stock-alerts"
              />
            )}
          </DashboardSectionCard>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <DashboardSectionCard
            title="Recent Orders"
            subtitle="Track equipment orders once the API is connected"
          >
            <DashboardEmptyPanel
              title="No orders available yet"
              description="Your placed orders and fulfillment statuses will appear here automatically once live order APIs are connected."
              endpointHint="GET /api/v1/orders/me"
            />
          </DashboardSectionCard>

          <DashboardSectionCard
            title="Service & AMC Requests"
            subtitle="Installation, repair, and maintenance visits"
          >
            <DashboardEmptyPanel
              title="No service requests available yet"
              description="Scheduled installations, repair tickets, and AMC health checks will appear here once connected."
              endpointHint="GET /api/v1/service-requests/me"
            />
          </DashboardSectionCard>
        </div>
      )}
    </div>
  );
}
