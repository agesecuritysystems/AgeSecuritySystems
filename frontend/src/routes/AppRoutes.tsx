// Connects all authentication, landing, user, and dashboard routes.

import { Navigate, Route, Routes } from "react-router-dom";

import LoginPage from "../features/auth/pages/LoginPage";
import RegisterPage from "../features/auth/pages/RegisterPage";
import ProtectedRoute from "../features/auth/components/ProtectedRoute";
import LandingPage from "../features/landing/pages/LandingPage";
import DashboardPage from "../features/dashboard/pages/DashboardPage";
import DashboardOverviewPage from "../features/dashboard/pages/DashboardOverviewPage";
import DashboardSectionPage from "../features/dashboard/pages/DashboardSectionPage";
import UsersRolesPage from "../features/dashboard/pages/UsersRolesPage";
import RoleGuard from "../features/user/components/RoleGuard";
import ProfilePage from "../features/user/pages/ProfilePage";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<LandingPage />} />

        <Route path="/dashboard" element={<DashboardPage />}>
          <Route index element={<DashboardOverviewPage />} />
          <Route
            path="orders"
            element={
              <DashboardSectionPage
                title="Sales Orders"
                subtitle="Track equipment orders, statuses, and GST totals."
                emptyTitle="No sales orders loaded"
                emptyDescription="Connect the live sales orders API to browse, filter, and manage orders."
                endpointHint="GET /api/v1/orders"
              />
            }
          />
          <Route
            path="invoices"
            element={
              <DashboardSectionPage
                title="Invoices & Payments"
                subtitle="GST invoices, payment receipts, and outstanding balances."
                emptyTitle="No invoices or payments loaded"
                emptyDescription="Connect the live invoices and payments APIs to view tax breakdowns and ledger history."
                endpointHint="GET /api/v1/invoices"
              />
            }
          />
          <Route
            path="services"
            element={
              <DashboardSectionPage
                title="Service & AMC"
                subtitle="CCTV installations, repair tickets, and maintenance contracts."
                emptyTitle="No service requests loaded"
                emptyDescription="Connect the live service requests API to track installations, repairs, and AMC schedules."
                endpointHint="GET /api/v1/service-requests"
              />
            }
          />
          <Route
            path="inventory"
            element={
              <RoleGuard allowedRoles={["ADMIN", "STAFF"]}>
                <DashboardSectionPage
                  title="Inventory & Stock"
                  subtitle="Monitor stock quantities, reorder alerts, and movements."
                  emptyTitle="No inventory records loaded"
                  emptyDescription="Connect the live inventory API to monitor real-time warehouse stock levels."
                  endpointHint="GET /api/v1/inventory"
                />
              </RoleGuard>
            }
          />
          <Route
            path="customers"
            element={
              <RoleGuard allowedRoles={["ADMIN", "STAFF"]}>
                <DashboardSectionPage
                  title="Customers"
                  subtitle="Manage individual and business customer accounts."
                  emptyTitle="No customer records loaded"
                  emptyDescription="Connect the live customers API to browse business parties, GSTINs, and contacts."
                  endpointHint="GET /api/v1/customers"
                />
              </RoleGuard>
            }
          />
          <Route
            path="dealers"
            element={
              <RoleGuard allowedRoles={["ADMIN", "STAFF"]}>
                <DashboardSectionPage
                  title="Dealers"
                  subtitle="Dealer approvals, status management, and credit limits."
                  emptyTitle="No dealer records loaded"
                  emptyDescription="Connect the live dealers API to review pending applications and active partners."
                  endpointHint="GET /api/v1/dealers"
                />
              </RoleGuard>
            }
          />
          <Route path="users" element={<UsersRolesPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Route>

      {/* Unknown route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
