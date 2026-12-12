import { useEffect } from "react";
import AuthLayout from "../../features/auth/AuthLayout";
import RegisterForm from "../../features/auth/RegisterForm";
import { useAuth } from "../../hooks/useAuth";
import { buildAuthPath, getSafeRedirectPath, navigate, ROUTES } from "../../routes/paths";

export default function RegisterPage() {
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
      title="Create your account"
      subtitle="Register with AgeSecuritySystems for CCTV orders, service tickets, and partner tools."
    >
      <RegisterForm
        redirectPath={redirectTo}
        onSuccess={() => navigate(redirectTo, { replace: true })}
        onSwitchToLogin={() => navigate(buildAuthPath(ROUTES.LOGIN, redirectTo))}
      />
    </AuthLayout>
  );
}
