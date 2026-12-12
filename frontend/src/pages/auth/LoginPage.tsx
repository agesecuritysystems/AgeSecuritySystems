import { useEffect } from "react";
import AuthLayout from "../../features/auth/AuthLayout";
import LoginForm from "../../features/auth/LoginForm";
import { useAuth } from "../../hooks/useAuth";
import { buildAuthPath, getSafeRedirectPath, navigate, ROUTES } from "../../routes/paths";

export default function LoginPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const redirectParam =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("redirect")
      : null;
  const redirectTo = getSafeRedirectPath(redirectParam, ROUTES.DASHBOARD);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, isLoading, redirectTo]);

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to access your AgeSecuritySystems account, orders, and GST invoices."
    >
      <LoginForm
        redirectPath={redirectTo}
        onSuccess={() => navigate(redirectTo, { replace: true })}
        onSwitchToRegister={() => navigate(buildAuthPath(ROUTES.REGISTER, redirectTo))}
      />
    </AuthLayout>
  );
}
