import { useState, type FormEvent } from "react";
import { signUpWithEmail } from "../../api/auth.api";
import { useAuth } from "../../hooks/useAuth";
import { getErrorMessage } from "../../lib/errors";
import {
  validateRegisterForm,
  type RegisterFormValues,
  type ValidationErrors,
} from "./auth.validation";
import GoogleAuthButton from "./GoogleAuthButton";

interface RegisterFormProps {
  redirectPath?: string;
  onSuccess: () => void;
  onSwitchToLogin?: () => void;
  onCancel?: () => void;
}

export default function RegisterForm({
  redirectPath = "/dashboard",
  onSuccess,
  onSwitchToLogin,
  onCancel,
}: RegisterFormProps) {
  const { refreshAuth } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors<RegisterFormValues>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const validation = validateRegisterForm({ name, email, password, confirmPassword });
    setFieldErrors(validation);
    if (Object.keys(validation).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      await signUpWithEmail({ name, email, password });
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
        label="Sign up with Google"
        disabled={submitting}
        onError={(msg) => setServerError(msg)}
      />

      <div className="relative flex items-center py-0.5">
        <div className="flex-1 border-t" style={{ borderColor: "var(--border-subtle)" }} />
        <span
          className="px-3 text-[11px] font-semibold uppercase tracking-wider"
          style={{ color: "var(--text-muted)" }}
        >
          or register with email
        </span>
        <div className="flex-1 border-t" style={{ borderColor: "var(--border-subtle)" }} />
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="register-name"
            className="mb-1.5 block text-xs font-semibold"
            style={{ color: "var(--text-secondary)" }}
          >
            Full Name
          </label>
          <input
            id="register-name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
            }}
            placeholder="Aarav Deshmukh"
            className="w-full rounded-xl px-3.5 py-2.5 text-sm outline-none transition"
            style={{
              background: "var(--bg-surface-2)",
              border: `1px solid ${fieldErrors.name ? "#ef4444" : "var(--border-mid)"}`,
              color: "var(--text-primary)",
            }}
          />
          {fieldErrors.name && (
            <p className="mt-1 text-xs font-medium" style={{ color: "#ef4444" }}>
              {fieldErrors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="mb-1.5 block text-xs font-semibold"
            style={{ color: "var(--text-secondary)" }}
          >
            Email Address
          </label>
          <input
            id="register-email"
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
              htmlFor="register-password"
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
            id="register-password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
            }}
            placeholder="Minimum 8 characters"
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

        <div>
          <label
            htmlFor="register-confirm-password"
            className="mb-1.5 block text-xs font-semibold"
            style={{ color: "var(--text-secondary)" }}
          >
            Confirm Password
          </label>
          <input
            id="register-confirm-password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (fieldErrors.confirmPassword) {
                setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
              }
            }}
            placeholder="Re-enter your password"
            className="w-full rounded-xl px-3.5 py-2.5 text-sm outline-none transition"
            style={{
              background: "var(--bg-surface-2)",
              border: `1px solid ${fieldErrors.confirmPassword ? "#ef4444" : "var(--border-mid)"}`,
              color: "var(--text-primary)",
            }}
          />
          {fieldErrors.confirmPassword && (
            <p className="mt-1 text-xs font-medium" style={{ color: "#ef4444" }}>
              {fieldErrors.confirmPassword}
            </p>
          )}
        </div>

        <p className="text-[11px] leading-relaxed" style={{ color: "var(--text-muted)" }}>
          Looking for wholesale pricing? You can apply for a Dealer Partner profile inside the
          dashboard right after creating your account.
        </p>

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
            {submitting ? "Creating account..." : "Create Account"}
          </button>
        </div>
      </form>

      {onSwitchToLogin && (
        <p className="text-center text-xs" style={{ color: "var(--text-secondary)" }}>
          Already have an account?{" "}
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="font-semibold underline-offset-2 hover:underline"
            style={{ color: "var(--accent-text)" }}
          >
            Sign in
          </button>
        </p>
      )}
    </div>
  );
}
