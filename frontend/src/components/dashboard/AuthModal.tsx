import { useState, type FormEvent } from "react";
import { ApiClientError, signInWithEmail, signUpWithEmail } from "../../lib/api";
import { ModalDialog } from "./DashboardPrimitives";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AuthModal({ open, onClose, onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (mode === "signin") {
        await signInWithEmail(email.trim(), password);
      } else {
        await signUpWithEmail(name.trim(), email.trim(), password);
      }
      onSuccess();
      onClose();
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError("Unable to reach the authentication server. Make sure the backend is running.");
      }
    } finally {
      setSubmitting(false);
    }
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
          onClick={() => {
            setMode("signin");
            setError(null);
          }}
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
          onClick={() => {
            setMode("signup");
            setError(null);
          }}
          className="rounded-lg py-2 text-xs font-semibold transition"
          style={{
            background: mode === "signup" ? "var(--accent-primary)" : "transparent",
            color: mode === "signup" ? "#ffffff" : "var(--text-secondary)",
          }}
        >
          Create Account
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === "signup" && (
          <div>
            <label
              htmlFor="auth-name"
              className="mb-1.5 block text-xs font-semibold"
              style={{ color: "var(--text-secondary)" }}
            >
              Full Name
            </label>
            <input
              id="auth-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Deshmukh"
              className="w-full rounded-xl px-3.5 py-2.5 text-sm outline-none"
              style={{
                background: "var(--bg-surface-2)",
                border: "1px solid var(--border-mid)",
                color: "var(--text-primary)",
              }}
            />
          </div>
        )}

        <div>
          <label
            htmlFor="auth-email"
            className="mb-1.5 block text-xs font-semibold"
            style={{ color: "var(--text-secondary)" }}
          >
            Email Address
          </label>
          <input
            id="auth-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.in"
            className="w-full rounded-xl px-3.5 py-2.5 text-sm outline-none"
            style={{
              background: "var(--bg-surface-2)",
              border: "1px solid var(--border-mid)",
              color: "var(--text-primary)",
            }}
          />
        </div>

        <div>
          <label
            htmlFor="auth-password"
            className="mb-1.5 block text-xs font-semibold"
            style={{ color: "var(--text-secondary)" }}
          >
            Password
          </label>
          <input
            id="auth-password"
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-xl px-3.5 py-2.5 text-sm outline-none"
            style={{
              background: "var(--bg-surface-2)",
              border: "1px solid var(--border-mid)",
              color: "var(--text-primary)",
            }}
          />
        </div>

        {error && (
          <div
            className="rounded-xl px-3.5 py-2.5 text-xs font-medium"
            style={{
              background: "rgba(239, 68, 68, 0.12)",
              border: "1px solid rgba(239, 68, 68, 0.30)",
              color: "#ef4444",
            }}
          >
            {error}
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2.5 text-xs font-semibold"
            style={{
              background: "var(--bg-surface-2)",
              color: "var(--text-secondary)",
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl px-5 py-2.5 text-xs font-semibold text-white transition disabled:opacity-60"
            style={{ background: "var(--accent-primary)" }}
          >
            {submitting
              ? "Please wait..."
              : mode === "signin"
                ? "Sign In"
                : "Create Account"}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
