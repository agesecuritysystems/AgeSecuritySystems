import { useCallback, useEffect, useMemo, useState } from "react";
import AuthModal from "../components/dashboard/AuthModal";
import {
  AlertTriangleIcon,
  BuildingIcon,
  InvoiceIcon,
  OrdersIcon,
  OverviewIcon,
  UsersIcon,
  WrenchIcon,
} from "../components/dashboard/DashboardIcons";
import {
  previewAdminDealers,
  previewAdminOutstanding,
  previewAdminOverview,
  previewAdminSales,
  previewAdminServiceRequests,
  previewDealerInvoices,
  previewDealerOrders,
  previewDealerOutstanding,
  previewDealerProfile,
  previewDealerServiceRequests,
  previewProducts,
  previewUserCustomer,
  previewUserInvoices,
  previewUserOrders,
  previewUserOutstanding,
  previewUserPayments,
  previewUserServiceRequests,
} from "../data/dashboardPreviewData";
import AdminDashboard from "../features/dashboard/AdminDashboard";
import DealerDashboard from "../features/dashboard/DealerDashboard";
import UserDashboard from "../features/dashboard/UserDashboard";
import DashboardShell, { type DashboardNavItem } from "../layouts/DashboardShell";
import {
  fetchAdminDealers,
  fetchAdminOutstanding,
  fetchAdminOverview,
  fetchAdminSales,
  fetchAdminServiceRequests,
  fetchCurrentUser,
  fetchMyCustomerProfile,
  fetchMyDealerProfile,
  fetchMyInvoices,
  fetchMyOrders,
  fetchMyOutstanding,
  fetchMyPayments,
  fetchMyServiceRequests,
  fetchProducts,
  signOut,
} from "../lib/api";
import type {
  AdminDashboardOverview,
  AdminOutstandingReport,
  AdminSalesAnalytics,
  CurrentUserProfile,
  CustomerProfile,
  DashboardLayoutRole,
  DealerRecord,
  OutstandingSummary,
  PaymentRecord,
  ProductItem,
  SalesInvoice,
  SalesOrder,
  ServiceRequest,
} from "../types/dashboard";

interface DashboardPageProps {
  initialRole?: DashboardLayoutRole;
  onNavigateHome: () => void;
}

function resolveUserRole(user: CurrentUserProfile): DashboardLayoutRole {
  const roles = new Set(user.roleAssignments.map((r) => r.role));
  if (roles.has("ADMIN") || roles.has("STAFF")) {
    return "admin";
  }
  if (roles.has("DEALER") || user.customerProfile?.dealer?.status === "ACTIVE") {
    return "dealer";
  }
  return "user";
}

function computeDateRange(range: "all" | "30d" | "90d"): { fromDate?: string; toDate?: string } {
  if (range === "all") return {};
  const now = new Date();
  const days = range === "30d" ? 30 : 90;
  const from = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  return {
    fromDate: from.toISOString(),
    toDate: now.toISOString(),
  };
}

export default function DashboardPage({ initialRole = "user", onNavigateHome }: DashboardPageProps) {
  const [liveUser, setLiveUser] = useState<CurrentUserProfile | null>(null);
  const [activeRole, setActiveRole] = useState<DashboardLayoutRole>(initialRole);
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [dateRange, setDateRange] = useState<"all" | "30d" | "90d">("all");
  const [loadingLive, setLoadingLive] = useState(false);

  // Live datasets (fallback to preview datasets when unauthenticated)
  const [customerProfile, setCustomerProfile] = useState<CustomerProfile>(previewUserCustomer);
  const [myDealer, setMyDealer] = useState<DealerRecord>(previewDealerProfile);
  const [myOrders, setMyOrders] = useState<SalesOrder[]>(previewUserOrders);
  const [myInvoices, setMyInvoices] = useState<SalesInvoice[]>(previewUserInvoices);
  const [myPayments, setMyPayments] = useState<PaymentRecord[]>(previewUserPayments);
  const [myOutstanding, setMyOutstanding] = useState<OutstandingSummary>(previewUserOutstanding);
  const [myRequests, setMyRequests] = useState<ServiceRequest[]>(previewUserServiceRequests);
  const [products, setProducts] = useState<ProductItem[]>(previewProducts);

  const [adminOverview, setAdminOverview] = useState<AdminDashboardOverview>(previewAdminOverview);
  const [adminSales, setAdminSales] = useState<AdminSalesAnalytics>(previewAdminSales);
  const [adminDealers, setAdminDealers] = useState<DealerRecord[]>(previewAdminDealers);
  const [adminOutstanding, setAdminOutstanding] =
    useState<AdminOutstandingReport>(previewAdminOutstanding);
  const [adminRequests, setAdminRequests] = useState<ServiceRequest[]>(previewAdminServiceRequests);

  const isLiveSession = liveUser !== null;
  const isAdminUser = Boolean(
    liveUser?.roleAssignments.some((r) => r.role === "ADMIN" || r.role === "STAFF"),
  );
  const canSwitchPreviewRole = !isLiveSession || isAdminUser;

  const loadWorkspaceData = useCallback(
    async (
      userOverride?: CurrentUserProfile | null,
      rangeOverride?: "all" | "30d" | "90d",
      showSpinner = true,
    ) => {
      if (showSpinner) {
        setLoadingLive(true);
      }
      try {
        const user = userOverride !== undefined ? userOverride : await fetchCurrentUser();
        setLiveUser(user);
        if (!user) {
          return;
        }

        const resolvedRole = resolveUserRole(user);
        setActiveRole(resolvedRole);

        const productsPromise = fetchProducts();

        if (resolvedRole === "admin") {
          const rangeParams = computeDateRange(rangeOverride ?? dateRange);
          const [ovRes, salesRes, dlrRes, outRes, srRes, prdRes] = await Promise.allSettled([
            fetchAdminOverview(rangeParams),
            fetchAdminSales(rangeParams),
            fetchAdminDealers(),
            fetchAdminOutstanding(),
            fetchAdminServiceRequests(),
            productsPromise,
          ]);
          if (ovRes.status === "fulfilled") setAdminOverview(ovRes.value);
          if (salesRes.status === "fulfilled") setAdminSales(salesRes.value);
          if (dlrRes.status === "fulfilled") setAdminDealers(dlrRes.value.items);
          if (outRes.status === "fulfilled") setAdminOutstanding(outRes.value);
          if (srRes.status === "fulfilled") setAdminRequests(srRes.value.items);
          if (prdRes.status === "fulfilled" && prdRes.value.items.length > 0) {
            setProducts(prdRes.value.items);
          }
        } else {
          const [custRes, dlrRes, ordRes, invRes, payRes, outRes, srRes, prdRes] =
            await Promise.allSettled([
              fetchMyCustomerProfile(),
              fetchMyDealerProfile(),
              fetchMyOrders(),
              fetchMyInvoices(),
              fetchMyPayments(),
              fetchMyOutstanding(),
              fetchMyServiceRequests(),
              productsPromise,
            ]);

          if (custRes.status === "fulfilled") {
            setCustomerProfile(custRes.value);
          } else {
            setCustomerProfile({
              id: "pending-customer",
              type: "INDIVIDUAL",
              name: user.name,
              phone: null,
              email: user.email,
              gstin: null,
              pan: null,
              userId: user.id,
              addresses: [],
              contacts: [],
              dealer: null,
            });
          }

          if (dlrRes.status === "fulfilled") {
            setMyDealer(dlrRes.value);
          }
          setMyOrders(ordRes.status === "fulfilled" ? ordRes.value.items : []);
          setMyInvoices(invRes.status === "fulfilled" ? invRes.value.items : []);
          setMyPayments(payRes.status === "fulfilled" ? payRes.value.items : []);
          if (outRes.status === "fulfilled") {
            setMyOutstanding(outRes.value);
          } else {
            setMyOutstanding({
              customer: {
                id: "pending",
                type: "INDIVIDUAL",
                name: user.name,
                phone: null,
                email: user.email,
                gstin: null,
                dealer: null,
              },
              summary: {
                totalInvoiced: "0.00",
                totalCompletedPayments: "0.00",
                totalAllocatedPayments: "0.00",
                unallocatedCredit: "0.00",
                totalInvoiceBalanceDue: "0.00",
                netOutstandingBalance: "0.00",
                overdueAmount: "0.00",
                completedPaymentCount: 0,
                openInvoiceCount: 0,
              },
              openInvoices: [],
            });
          }
          setMyRequests(srRes.status === "fulfilled" ? srRes.value.items : []);
          if (prdRes.status === "fulfilled" && prdRes.value.items.length > 0) {
            setProducts(prdRes.value.items);
          }
        }
      } catch {
        // No active session or backend offline: stay cleanly in Preview Mode
        setLiveUser(null);
      } finally {
        setLoadingLive(false);
      }
    },
    [dateRange],
  );

  useEffect(() => {
    let active = true;
    fetchCurrentUser()
      .then((user) => {
        if (active) {
          void loadWorkspaceData(user, dateRange, false);
        }
      })
      .catch(() => {
        // Unauthenticated or backend offline: stay in Preview Mode
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRoleChange = (nextRole: DashboardLayoutRole) => {
    setActiveRole(nextRole);
    setActiveTab("overview");
    setSearchQuery("");
  };

  const handleDateRangeChange = (nextRange: "all" | "30d" | "90d") => {
    setDateRange(nextRange);
    if (isLiveSession && isAdminUser) {
      void loadWorkspaceData(liveUser, nextRange);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } finally {
      setLiveUser(null);
      setCustomerProfile(previewUserCustomer);
      setMyDealer(previewDealerProfile);
      setMyOrders(previewUserOrders);
      setMyInvoices(previewUserInvoices);
      setMyPayments(previewUserPayments);
      setMyOutstanding(previewUserOutstanding);
      setMyRequests(previewUserServiceRequests);
      setAdminOverview(previewAdminOverview);
      setAdminSales(previewAdminSales);
      setAdminDealers(previewAdminDealers);
      setAdminOutstanding(previewAdminOutstanding);
      setAdminRequests(previewAdminServiceRequests);
      setActiveRole("user");
      setActiveTab("overview");
    }
  };

  const navItems = useMemo<DashboardNavItem[]>(() => {
    if (activeRole === "admin") {
      return [
        { id: "overview", label: "Command Overview", icon: <OverviewIcon className="h-4 w-4" /> },
        {
          id: "dealers",
          label: "Dealer Network",
          icon: <BuildingIcon className="h-4 w-4" />,
          badge: adminOverview.businessStats.dealers.pending || undefined,
        },
        {
          id: "inventory",
          label: "Stock Alerts",
          icon: <AlertTriangleIcon className="h-4 w-4" />,
          badge: adminOverview.stockAlerts.lowStockCount || undefined,
        },
        {
          id: "finance",
          label: "Finance & Dues",
          icon: <InvoiceIcon className="h-4 w-4" />,
          badge: adminOverview.payments.overdueInvoicesCount || undefined,
        },
        {
          id: "service",
          label: "Service Dispatch",
          icon: <WrenchIcon className="h-4 w-4" />,
          badge: adminOverview.businessStats.serviceRequests.openUrgentCount || undefined,
        },
      ];
    }

    if (activeRole === "dealer") {
      const dealerOrders = isLiveSession ? myOrders : previewDealerOrders;
      const dealerOpenInv = isLiveSession
        ? myOutstanding.summary.openInvoiceCount
        : previewDealerOutstanding.summary.openInvoiceCount;
      return [
        { id: "overview", label: "Partner Overview", icon: <OverviewIcon className="h-4 w-4" /> },
        {
          id: "orders",
          label: "Bulk Orders",
          icon: <OrdersIcon className="h-4 w-4" />,
          badge: dealerOrders.length || undefined,
        },
        {
          id: "ledger",
          label: "GST Ledger",
          icon: <InvoiceIcon className="h-4 w-4" />,
          badge: dealerOpenInv || undefined,
        },
        { id: "support", label: "Support & RMA", icon: <WrenchIcon className="h-4 w-4" /> },
        { id: "partner", label: "Partner Profile", icon: <BuildingIcon className="h-4 w-4" /> },
      ];
    }

    return [
      { id: "overview", label: "Overview", icon: <OverviewIcon className="h-4 w-4" /> },
      {
        id: "orders",
        label: "My Orders",
        icon: <OrdersIcon className="h-4 w-4" />,
        badge: myOrders.length || undefined,
      },
      { id: "billing", label: "Invoices & Payments", icon: <InvoiceIcon className="h-4 w-4" /> },
      {
        id: "service",
        label: "Service & AMC",
        icon: <WrenchIcon className="h-4 w-4" />,
        badge: myRequests.filter((r) => r.status !== "COMPLETED" && r.status !== "CANCELLED").length || undefined,
      },
      { id: "profile", label: "Profile & Sites", icon: <UsersIcon className="h-4 w-4" /> },
    ];
  }, [activeRole, adminOverview, isLiveSession, myOrders, myOutstanding, myRequests]);

  const headerText = useMemo(() => {
    if (activeRole === "admin") {
      return {
        title: "Admin Command Center",
        subtitle: "Monitor GST revenue, dealer approvals, low-stock SKUs, and field dispatch.",
      };
    }
    if (activeRole === "dealer") {
      return {
        title: "Dealer Partner Portal",
        subtitle: "Wholesale bulk procurement, credit utilization, and B2B GST ledger.",
      };
    }
    return {
      title: "Customer Security Portal",
      subtitle: "Track equipment orders, GST invoices, and installation or AMC visits.",
    };
  }, [activeRole]);

  return (
    <>
      <DashboardShell
        activeRole={activeRole}
        onRoleChange={handleRoleChange}
        canSwitchPreviewRole={canSwitchPreviewRole}
        isLiveSession={isLiveSession}
        liveUser={liveUser}
        navItems={navItems}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        pageTitle={headerText.title}
        pageSubtitle={headerText.subtitle}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onNavigateHome={onNavigateHome}
        onOpenAuth={() => setAuthModalOpen(true)}
        onSignOut={handleSignOut}
      >
        {!isLiveSession && (
          <div
            className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-xs"
            style={{
              background: "var(--accent-soft-bg)",
              border: "1px solid var(--accent-soft-border)",
              color: "var(--text-secondary)",
            }}
          >
            <span>
              Viewing <strong style={{ color: "var(--text-primary)" }}>Interactive Preview Data</strong>. Use the top-right switcher to compare{" "}
              <strong style={{ color: "var(--accent-text)" }}>Default User</strong>,{" "}
              <strong style={{ color: "var(--accent-text)" }}>Dealer</strong>, and{" "}
              <strong style={{ color: "var(--accent-text)" }}>Admin</strong> layouts, or sign in to load live backend records.
            </span>
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="font-semibold underline-offset-2 hover:underline"
              style={{ color: "var(--accent-text)" }}
            >
              Sign In →
            </button>
          </div>
        )}

        {loadingLive && (
          <div className="mb-4 text-xs font-medium" style={{ color: "var(--accent-text)" }}>
            Syncing workspace data...
          </div>
        )}

        {activeRole === "user" && (
          <UserDashboard
            activeTab={activeTab}
            onTabChange={setActiveTab}
            searchQuery={searchQuery}
            isLiveSession={isLiveSession}
            customer={customerProfile}
            orders={myOrders}
            invoices={myInvoices}
            payments={myPayments}
            outstanding={myOutstanding}
            serviceRequests={myRequests}
            onRefresh={() => void loadWorkspaceData(liveUser, dateRange)}
          />
        )}

        {activeRole === "dealer" && (
          <DealerDashboard
            activeTab={activeTab}
            onTabChange={setActiveTab}
            searchQuery={searchQuery}
            isLiveSession={isLiveSession && !isAdminUser}
            dealer={isLiveSession && !isAdminUser ? myDealer : previewDealerProfile}
            orders={isLiveSession && !isAdminUser ? myOrders : previewDealerOrders}
            invoices={isLiveSession && !isAdminUser ? myInvoices : previewDealerInvoices}
            outstanding={isLiveSession && !isAdminUser ? myOutstanding : previewDealerOutstanding}
            serviceRequests={isLiveSession && !isAdminUser ? myRequests : previewDealerServiceRequests}
            products={products}
            onRefresh={() => void loadWorkspaceData(liveUser, dateRange)}
          />
        )}

        {activeRole === "admin" && (
          <AdminDashboard
            activeTab={activeTab}
            onTabChange={setActiveTab}
            searchQuery={searchQuery}
            isLiveSession={isLiveSession}
            isAdminUser={isAdminUser}
            overview={adminOverview}
            sales={adminSales}
            dealers={adminDealers}
            outstanding={adminOutstanding}
            serviceRequests={adminRequests}
            dateRange={dateRange}
            onDateRangeChange={handleDateRangeChange}
            onRefresh={() => void loadWorkspaceData(liveUser, dateRange)}
          />
        )}
      </DashboardShell>

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={() => void loadWorkspaceData(undefined, dateRange)}
      />
    </>
  );
}
