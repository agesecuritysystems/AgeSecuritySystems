// Registration screen.

import { Navigate } from "react-router-dom";

import RegisterForm from "../components/RegisterForm";
import { useAuth } from "../hooks/useAuth";

export default function RegisterPage() {
  const { user, isLoading } = useAuth();

  if (!isLoading && user) {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10">
      <RegisterForm />
    </main>
  );
}
