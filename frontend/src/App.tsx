import { useEffect, useState } from "react";
import "./App.css";
import DashboardPage from "./pages/DashboardPage";
import HomePage from "./pages/HomePage";
import type { DashboardLayoutRole } from "./types/dashboard";

type AppRoute = "home" | "dashboard";

function readRouteFromUrl(): { route: AppRoute; role: DashboardLayoutRole } {
  const path = window.location.pathname.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  const roleParam = params.get("role");
  const role: DashboardLayoutRole =
    roleParam === "dealer" || roleParam === "admin" || roleParam === "user"
      ? roleParam
      : "user";

  if (path.startsWith("/dashboard")) {
    return { route: "dashboard", role };
  }
  return { route: "home", role };
}

function App() {
  const [navState, setNavState] = useState(readRouteFromUrl);

  useEffect(() => {
    const onPopState = () => {
      setNavState(readRouteFromUrl());
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = (route: AppRoute, role?: DashboardLayoutRole) => {
    const nextUrl =
      route === "dashboard"
        ? role
          ? `/dashboard?role=${role}`
          : "/dashboard"
        : "/";
    window.history.pushState({}, "", nextUrl);
    setNavState({ route, role: role ?? navState.role });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (navState.route === "dashboard") {
    return (
      <DashboardPage
        initialRole={navState.role}
        onNavigateHome={() => navigate("home")}
      />
    );
  }

  return <HomePage onOpenDashboard={(role) => navigate("dashboard", role)} />;
}

export default App;
