import { useState } from "react";
import LoginForm from "../../features/auth/LoginForm";
import RegisterForm from "../../features/auth/RegisterForm";
import { ModalDialog } from "./DashboardPrimitives";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialMode?: "signin" | "signup";
}

export default function AuthModal({
  open,
  onClose,
  onSuccess,
  initialMode = "signin",
}: AuthModalProps) {
  const [mode, setMode] = useState<"signin" | "signup">(initialMode);

  const handleSuccess = () => {
    onSuccess();
    onClose();
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={mode === "signin" ? "Sign in to AgeSecuritySystems" : "Create your customer account"}
      subtitle="Connects to Better Auth for live orders, GST invoices, and dealer tools."
    >
      <div
        className="mb-5 grid grid-cols-2 rounded-xl p-1"
        style={{
          background: "var(--bg-surface-2)",
          border: "1px solid var(--border-subtle)",
        }}
      >
        <button
          type="button"
          onClick={() => setMode("signin")}
          className="rounded-lg py-2 text-xs font-semibold transition"
          style={{
            background: mode === "signin" ? "var(--accent-primary)" : "transparent",
            color: mode === "signin" ? "#ffffff" : "var(--text-secondary)",
          }}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => setMode("signup")}
          className="rounded-lg py-2 text-xs font-semibold transition"
          style={{
            background: mode === "signup" ? "var(--accent-primary)" : "transparent",
            color: mode === "signup" ? "#ffffff" : "var(--text-secondary)",
          }}
        >
          Create Account
        </button>
      </div>

      {mode === "signin" ? (
        <LoginForm
          onSuccess={handleSuccess}
          onCancel={onClose}
          onSwitchToRegister={() => setMode("signup")}
        />
      ) : (
        <RegisterForm
          onSuccess={handleSuccess}
          onCancel={onClose}
          onSwitchToLogin={() => setMode("signin")}
        />
      )}
    </ModalDialog>
  );
}
