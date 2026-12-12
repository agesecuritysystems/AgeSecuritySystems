import { authClient } from "../lib/auth-client";
import { ApiClientError, emitError } from "../lib/errors";
import type { LoginCredentials, RegisterCredentials } from "../types/auth";

interface BetterAuthErrorShape {
  message?: string;
  status?: number;
  statusText?: string;
  code?: string;
}

function toAuthError(error: BetterAuthErrorShape | null | undefined, fallback: string): ApiClientError {
  const status = typeof error?.status === "number" ? error.status : 400;
  const message =
    (typeof error?.message === "string" && error.message.trim()) ||
    (typeof error?.statusText === "string" && error.statusText.trim()) ||
    fallback;
  return new ApiClientError(status, message, error?.code);
}

function toNetworkError(err: unknown): ApiClientError {
  if (err instanceof ApiClientError) {
    return err;
  }
  return new ApiClientError(
    0,
    "Unable to reach the authentication server. Make sure the backend is running.",
    "NETWORK_ERROR",
  );
}

function handleAndThrowAuthError(err: unknown): never {
  const normalized = toNetworkError(err);
  if (!normalized.reported) {
    emitError(normalized);
  }
  throw normalized;
}

export async function signInWithEmail({
  email,
  password,
  rememberMe = true,
}: LoginCredentials): Promise<void> {
  try {
    const result = await authClient.signIn.email({
      email: email.trim(),
      password,
      rememberMe,
    });

    if (result.error) {
      throw toAuthError(result.error, "Invalid email or password");
    }
  } catch (err) {
    handleAndThrowAuthError(err);
  }
}

export async function signUpWithEmail({
  name,
  email,
  password,
}: RegisterCredentials): Promise<void> {
  try {
    const result = await authClient.signUp.email({
      name: name.trim(),
      email: email.trim(),
      password,
    });

    if (result.error) {
      throw toAuthError(result.error, "Unable to create account");
    }
  } catch (err) {
    handleAndThrowAuthError(err);
  }
}

export async function signInWithGoogle(callbackPath = "/dashboard"): Promise<void> {
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const callbackURL = callbackPath.startsWith("http")
    ? callbackPath
    : `${origin}${callbackPath.startsWith("/") ? callbackPath : `/${callbackPath}`}`;

  try {
    const result = await authClient.signIn.social({
      provider: "google",
      callbackURL,
    });

    if (result?.error) {
      throw toAuthError(result.error, "Unable to start Google sign-in");
    }
  } catch (err) {
    handleAndThrowAuthError(err);
  }
}

export async function signOutUser(): Promise<void> {
  try {
    const result = await authClient.signOut();
    if (result?.error) {
      throw toAuthError(result.error, "Failed to sign out");
    }
  } catch (err) {
    handleAndThrowAuthError(err);
  }
}
