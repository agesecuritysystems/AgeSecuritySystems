import { useState } from "react";
import { signInWithGoogle } from "../../api/auth.api";
import { getErrorMessage } from "../../lib/errors";

interface GoogleAuthButtonProps {
  callbackPath?: string;
  label?: string;
  disabled?: boolean;
  onError?: (message: string) => void;
}

export default function GoogleAuthButton({
  callbackPath = "/dashboard",
  label = "Continue with Google",
  disabled = false,
  onError,
}: GoogleAuthButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      await signInWithGoogle(callbackPath);
    } catch (err) {
      onError?.(getErrorMessage(err, "Unable to start Google sign-in right now."));
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      disabled={disabled || loading}
      onClick={() => void handleGoogleSignIn()}
      className="flex w-full items-center justify-center gap-2.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
      style={{
        background: "var(--bg-surface-2)",
        border: "1px solid var(--border-mid)",
        color: "var(--text-primary)",
      }}
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
        <path
          fill="#EA4335"
          d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.9-5.4 3.9-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12Z"
        />
        <path
          fill="#34A853"
          d="M3.6 7.5 6.8 9.8C7.7 7.6 9.7 6 12 6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 8.3 2.5 5.1 4.6 3.6 7.5Z"
        />
        <path
          fill="#FBBC05"
          d="M12 21.5c2.5 0 4.6-.8 6.2-2.3l-2.9-2.4c-.8.6-1.9 1-3.3 1-3.8 0-5.1-2.6-5.4-3.8l-3.2 2.5c1.5 3 4.7 5 8.6 5Z"
        />
        <path
          fill="#4285F4"
          d="M21.1 12.2c0-.6-.1-1.1-.2-1.6H12v3.9h5.4c-.3 1.4-1.1 2.5-2.1 3.2l2.9 2.4c1.7-1.6 2.9-4.1 2.9-7.9Z"
        />
      </svg>
      <span>{loading ? "Redirecting to Google..." : label}</span>
    </button>
  );
}
