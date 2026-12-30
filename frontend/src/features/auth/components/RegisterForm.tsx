
// Handles email/password account registration.

import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import { registerWithEmail } from "../api/auth.api";
import GoogleAuthButton from "./GoogleAuthButton";
import AuthErrorMessage from "./AuthErrorMessage";

interface RegisterFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
  onSwitchToLogin?: () => void;
}

export default function RegisterForm({
  onSuccess,
  onCancel,
  onSwitchToLogin,
}: RegisterFormProps) {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (loading) return;

    setError("");

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setError("Please enter your full name.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const result = await registerWithEmail(
        trimmedName,
        trimmedEmail,
        password
      );

      if (result.error) {
        setError(
          result.error.message ??
            "Registration failed. Please try again."
        );
        return;
      }

      // Modal usage: notify AuthModal about successful registration.
      if (onSuccess) {
        onSuccess();
      } else {
        // Standalone registration page.
        navigate("/", { replace: true });
      }
    } catch {
      setError("Unable to create your account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md space-y-6 rounded-xl border p-6 shadow-sm">
      <div>
        <h1 className="text-2xl font-bold">Create your account</h1>
        <p className="mt-2 text-sm text-gray-500">
          Register with Age Security Systems.
        </p>
      </div>

      <AuthErrorMessage message={error} />

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="register-name"
            className="mb-1 block text-sm font-medium"
          >
            Full name
          </label>

          <input
            id="register-name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Your full name"
            autoComplete="name"
            disabled={loading}
            required
            className="w-full rounded-md border px-3 py-3 disabled:opacity-50"
          />
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="mb-1 block text-sm font-medium"
          >
            Email address
          </label>

          <input
            id="register-email"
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
            htmlFor="register-password"
            className="mb-1 block text-sm font-medium"
          >
            Password
          </label>

          <input
            id="register-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="At least 8 characters"
            autoComplete="new-password"
            minLength={8}
            disabled={loading}
            required
            className="w-full rounded-md border px-3 py-3 disabled:opacity-50"
          />
        </div>

        <div>
          <label
            htmlFor="register-confirm-password"
            className="mb-1 block text-sm font-medium"
          >
            Confirm password
          </label>

          <input
            id="register-confirm-password"
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Enter password again"
            autoComplete="new-password"
            minLength={8}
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
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>

      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-gray-200" />
        <span className="text-sm text-gray-500">OR</span>
        <div className="h-px flex-1 bg-gray-200" />
      </div>

      <GoogleAuthButton />

      <p className="text-center text-sm text-gray-600">
        Already have an account?{" "}
        {onSwitchToLogin ? (
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="font-semibold text-blue-600 hover:underline"
          >
            Sign in
          </button>
        ) : (
          <Link
            to="/login"
            className="font-semibold text-blue-600 hover:underline"
          >
            Sign in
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
