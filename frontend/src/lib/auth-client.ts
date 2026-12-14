// Creates one Better Auth client for the entire frontend.


import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  // Your Express backend
  baseURL: import.meta.env.VITE_API_URL,

  // Allow browser cookies to be sent with requests.
  fetchOptions: {
    credentials: "include",   // ensures browser requests include cookies, which are used for session authentication.
  },
});
