
import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import { loginWithEmail } from "../api/auth.api";
import GoogleAuthButton from "./GoogleAuthButton";
import AuthErrorMessage from "./AuthErrorMessage";

interface LoginFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
  onSwitchToRegister?: () => void;
}

export default function LoginForm({
  onSuccess,
  onCancel,
  onSwitchToRegister,
}: LoginFormProps) {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const result = await loginWithEmail(email.trim(), password);

      if (result.error) {
        setError(
          result.error.message ?? "Login failed. Please try again."
        );
        return;
      }

      // Modal usage: notify the parent component.
      if (onSuccess) {
        onSuccess();
      } else {
        // Standalone page usage: navigate after login.
        navigate("/", { replace: true });
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md space-y-6 rounded-xl border p-6 shadow-sm">
      <div>
        <h1 className="text-2xl font-bold">Welcome back</h1>
        <p className="mt-2 text-sm text-gray-500">
          Sign in to your Age Security Systems account.
        </p>
      </div>

      <AuthErrorMessage message={error} />

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="mb-1 block text-sm font-medium"
          >
            Email address
          </label>

          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            disabled={loading}
            required
            className="w-full rounded-md border px-3 py-3 disabled:opacity-50"
          />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1 block text-sm font-medium"
          >
            Password
          </label>

          <input
            id="login-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            autoComplete="current-password"
            disabled={loading}
            required
            className="w-full rounded-md border px-3 py-3 disabled:opacity-50"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-gray-200" />
        <span className="text-sm text-gray-500">OR</span>
        <div className="h-px flex-1 bg-gray-200" />
      </div>

      <GoogleAuthButton />

      <p className="text-center text-sm text-gray-600">
        Don't have an account?{" "}
        {onSwitchToRegister ? (
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="font-semibold text-blue-600 hover:underline"
          >
            Create account
          </button>
        ) : (
          <Link
            to="/register"
            className="font-semibold text-blue-600 hover:underline"
          >
            Create account
          </Link>
        )}
      </p>

      {onCancel && (
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="w-full rounded-md border px-4 py-2 text-sm font-medium transition hover:bg-gray-50 disabled:opacity-50"
        >
          Cancel
        </button>
      )}
    </div>
  );
}
