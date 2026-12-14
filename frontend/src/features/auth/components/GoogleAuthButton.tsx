// Starts Google OAuth.

import { useState } from "react";
import { loginWithGoogle } from "../api/auth.api";
import AuthErrorMessage from "./AuthErrorMessage";

export default function GoogleAuthButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError("");

    try {
      const result = await loginWithGoogle();

      if (result.error) {
        setError(
          result.error.message ?? "Google sign-in failed. Please try again.",
        );
      }
    } catch {
      setError("Unable to connect to Google login.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={loading}
        className="w-full rounded-md border border-gray-300 px-4 py-3 font-medium hover:bg-gray-50 disabled:opacity-50"
      >
        {loading ? "Connecting to Google..." : "Continue with Google"}
      </button>

      <AuthErrorMessage message={error} />
    </div>
  );
}
