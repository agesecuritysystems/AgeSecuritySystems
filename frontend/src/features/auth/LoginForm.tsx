import { useState, type FormEvent } from "react";
import { signInWithEmail } from "../../api/auth.api";
import { useAuth } from "../../hooks/useAuth";
import { getErrorMessage } from "../../lib/errors";
import { validateLoginForm, type ValidationErrors, type LoginFormValues } from "./auth.validation";
import GoogleAuthButton from "./GoogleAuthButton";

interface LoginFormProps {
  redirectPath?: string;
  onSuccess: () => void;
  onSwitchToRegister?: () => void;
  onCancel?: () => void;
}

export default function LoginForm({
  redirectPath = "/dashboard",
  onSuccess,
  onSwitchToRegister,
  onCancel,
}: LoginFormProps) {
  const { refreshAuth } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors<LoginFormValues>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const validation = validateLoginForm({ email, password });
    setFieldErrors(validation);
    if (Object.keys(validation).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      await signInWithEmail({ email, password, rememberMe });
      await refreshAuth();
      onSuccess();
    } catch (err) {
      setServerError(
        getErrorMessage(
          err,
          "Unable to reach the authentication server. Make sure the backend is running.",
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <GoogleAuthButton
        callbackPath={redirectPath}
        disabled={submitting}
        onError={(msg) => setServerError(msg)}
      />

      <div className="relative flex items-center py-0.5">
        <div className="flex-1 border-t" style={{ borderColor: "var(--border-subtle)" }} />
        <span
          className="px-3 text-[11px] font-semibold uppercase tracking-wider"
          style={{ color: "var(--text-muted)" }}
        >
          or sign in with email
        </span>
        <div className="flex-1 border-t" style={{ borderColor: "var(--border-subtle)" }} />
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-xs font-semibold"
            style={{ color: "var(--text-secondary)" }}
          >
            Email Address
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
            }}
            placeholder="you@company.in"
            className="w-full rounded-xl px-3.5 py-2.5 text-sm outline-none transition"
            style={{
              background: "var(--bg-surface-2)",
              border: `1px solid ${fieldErrors.email ? "#ef4444" : "var(--border-mid)"}`,
              color: "var(--text-primary)",
            }}
          />
          {fieldErrors.email && (
            <p className="mt-1 text-xs font-medium" style={{ color: "#ef4444" }}>
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold"
              style={{ color: "var(--text-secondary)" }}
            >
              Password
            </label>
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="text-[11px] font-semibold"
              style={{ color: "var(--accent-text)" }}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
            }}
            placeholder="••••••••"
            className="w-full rounded-xl px-3.5 py-2.5 text-sm outline-none transition"
            style={{
              background: "var(--bg-surface-2)",
              border: `1px solid ${fieldErrors.password ? "#ef4444" : "var(--border-mid)"}`,
              color: "var(--text-primary)",
            }}
          />
          {fieldErrors.password && (
            <p className="mt-1 text-xs font-medium" style={{ color: "#ef4444" }}>
              {fieldErrors.password}
            </p>
          )}
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-xs" style={{ color: "var(--text-secondary)" }}>
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-3.5 w-3.5 rounded accent-blue-500"
          />
          Keep me signed in on this device
        </label>

        {serverError && (
          <div
            role="alert"
            className="rounded-xl px-3.5 py-2.5 text-xs font-medium"
            style={{
              background: "rgba(239, 68, 68, 0.12)",
              border: "1px solid rgba(239, 68, 68, 0.30)",
              color: "#ef4444",
            }}
          >
            {serverError}
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="rounded-xl px-4 py-2.5 text-xs font-semibold"
              style={{
                background: "var(--bg-surface-2)",
                color: "var(--text-secondary)",
              }}
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={submitting}
            className={`${onCancel ? "" : "w-full "}rounded-xl px-5 py-2.5 text-xs font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm`}
            style={{ background: "var(--accent-primary)" }}
          >
            {submitting ? "Signing in..." : "Sign In"}
          </button>
        </div>
      </form>

      {onSwitchToRegister && (
        <p className="text-center text-xs" style={{ color: "var(--text-secondary)" }}>
          New to AgeSecuritySystems?{" "}
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="font-semibold underline-offset-2 hover:underline"
            style={{ color: "var(--accent-text)" }}
          >
            Create an account
          </button>
        </p>
      )}
    </div>
  );
}
