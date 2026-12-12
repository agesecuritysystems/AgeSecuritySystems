import { useEffect, useState } from "react";
import DashboardPage from "../pages/DashboardPage";
import HomePage from "../pages/HomePage";
import NotFoundPage from "../pages/NotFoundPage";
import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";
import type { DashboardLayoutRole } from "../types/dashboard";
import { NAVIGATE_EVENT, navigate, ROUTES } from "./paths";

type MatchedRoute =
  | { name: "home" }
  | { name: "login" }
  | { name: "register" }
  | { name: "dashboard"; role: DashboardLayoutRole }
  | { name: "notFound" };

function matchCurrentRoute(): MatchedRoute {
  const rawPath = window.location.pathname.toLowerCase();
  const path = rawPath.length > 1 ? rawPath.replace(/\/+$/, "") : rawPath;
  const params = new URLSearchParams(window.location.search);
  const roleParam = params.get("role");
  const role: DashboardLayoutRole =
    roleParam === "dealer" || roleParam === "admin" || roleParam === "user"
      ? roleParam
      : "user";

  if (path === ROUTES.HOME) {
    return { name: "home" };
  }
  if (path === ROUTES.LOGIN) {
    return { name: "login" };
  }
  if (path === ROUTES.REGISTER || path === ROUTES.SIGNUP) {
    return { name: "register" };
  }
  if (path === ROUTES.DASHBOARD) {
    return { name: "dashboard", role };
  }
  return { name: "notFound" };
}

export default function AppRoutes() {
  const [matched, setMatched] = useState<MatchedRoute>(matchCurrentRoute);

  useEffect(() => {
    const syncRoute = () => {
      setMatched(matchCurrentRoute());
    };

    window.addEventListener("popstate", syncRoute);
    window.addEventListener(NAVIGATE_EVENT, syncRoute);
    return () => {
      window.removeEventListener("popstate", syncRoute);
      window.removeEventListener(NAVIGATE_EVENT, syncRoute);
    };
  }, []);

  if (matched.name === "login") {
    return <LoginPage />;
  }

  if (matched.name === "register") {
    return <RegisterPage />;
  }

  if (matched.name === "dashboard") {
    return (
      <DashboardPage
        initialRole={matched.role}
        onNavigateHome={() => navigate(ROUTES.HOME)}
      />
    );
  }

  if (matched.name === "home") {
    return (
      <HomePage
        onOpenDashboard={(role) =>
          navigate(role ? `${ROUTES.DASHBOARD}?role=${role}` : ROUTES.DASHBOARD)
        }
      />
    );
  }

  return <NotFoundPage />;
}
