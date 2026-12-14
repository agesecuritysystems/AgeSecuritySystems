// Contains functions for email sign-in, registration, Google login and logout.



import { authClient } from "../../../lib/auth-client";

// Email and password login
export const loginWithEmail = async (
  email: string,
  password: string
) => {
  return authClient.signIn.email({
    email,
    password,
    callbackURL: "/dashboard",
  });
};

// Register a new account
export const registerWithEmail = async (
  name: string,
  email: string,
  password: string
) => {
  return authClient.signUp.email({
    name,
    email,
    password,
    callbackURL: "/dashboard",
  });
};

// Google login / registration
export const loginWithGoogle = async () => {
  return authClient.signIn.social({
    provider: "google",
    callbackURL: `${window.location.origin}/dashboard`,
    errorCallbackURL: `${window.location.origin}/login?error=oauth`,
  });
};

// Logout
export const logoutUser = async () => {
  return authClient.signOut();
};

// Get the current session
export const getCurrentSession = async () => {
  return authClient.getSession();
};
