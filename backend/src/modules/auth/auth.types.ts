import type { UserRole } from "../../../generated/prisma/enums";
import { auth } from "./auth";

export type AuthSession = typeof auth.$Infer.Session; // correct session type from better-auth

export type AuthUser = AuthSession["user"]  // authenticated user's type

export type AppRole = UserRole;  // reuses prisma enum 







