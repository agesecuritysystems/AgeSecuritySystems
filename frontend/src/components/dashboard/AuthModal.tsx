
import { useEffect, useState } from "react";

import LoginForm from "../../features/auth/components/LoginForm";
import RegisterForm from "../../features/auth/components/RegisterForm";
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

  // Reset the modal mode when it opens or its initial mode changes.
  useEffect(() => {
    if (open) {
      setMode(initialMode);
    }
  }, [open, initialMode]);

  const handleSuccess = () => {
    onSuccess();
    onClose();
  };

  const switchToSignIn = () => {
    setMode("signin");
  };

  const switchToSignUp = () => {
    setMode("signup");
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={
        mode === "signin"
          ? "Sign in to Age Security Systems"
          : "Create your customer account"
      }
      subtitle="Connect to your account for live orders, GST invoices, and dealer tools."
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
          onClick={switchToSignIn}
          aria-pressed={mode === "signin"}
          className="rounded-lg py-2 text-xs font-semibold transition"
          style={{
            background:
              mode === "signin" ? "var(--accent-primary)" : "transparent",
            color:
              mode === "signin" ? "#ffffff" : "var(--text-secondary)",
          }}
        >
          Sign In
        </button>

        <button
          type="button"
          onClick={switchToSignUp}
          aria-pressed={mode === "signup"}
          className="rounded-lg py-2 text-xs font-semibold transition"
          style={{
            background:
              mode === "signup" ? "var(--accent-primary)" : "transparent",
            color:
              mode === "signup" ? "#ffffff" : "var(--text-secondary)",
          }}
        >
          Create Account
        </button>
      </div>

      {mode === "signin" ? (
        <LoginForm
          onSuccess={handleSuccess}
          onCancel={onClose}
          onSwitchToRegister={switchToSignUp}
        />
      ) : (
        <RegisterForm
          onSuccess={handleSuccess}
          onCancel={onClose}
          onSwitchToLogin={switchToSignIn}
        />
      )}
    </ModalDialog>
  );
}
