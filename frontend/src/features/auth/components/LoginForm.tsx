// 	Handles email/password login. This handles normal email/password sign-in.


import { useState } from "react";
import type React from "react";
import { Link, useNavigate } from "react-router-dom";

import { loginWithEmail } from "../api/auth.api";
import GoogleAuthButton from "./GoogleAuthButton";
import AuthErrorMessage from "./AuthErrorMessage";

export default function LoginForm() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: Parameters<
  NonNullable<React.ComponentProps<"form">["onSubmit"]>
>[0]) => {
    event.preventDefault();

    setLoading(true);
    setError("");

    try {
      const result = await loginWithEmail(email, password);

      if (result.error) {
       setError(result.error.message ?? "Login failed. Please try again.");
        return;
      }

      navigate("/dashboard", { replace: true });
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
          <label htmlFor="email" className="mb-1 block text-sm font-medium">
            Email address
          </label>

          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
            className="w-full rounded-md border px-3 py-3"
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium">
            Password
          </label>

          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
            className="w-full rounded-md border px-3 py-3"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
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
        <Link to="/register" className="font-semibold text-blue-600">
          Create account
        </Link>
      </p>
    </div>
  );
}
