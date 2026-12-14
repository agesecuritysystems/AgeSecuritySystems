// Contains functions for email sign-in, registration, Google login and logout.


import { authClient } from "../../../lib/auth-client";

export type AuthSession = typeof authClient.$Infer.Session;

export type AuthUser = AuthSession["user"];

