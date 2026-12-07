import type { AuthSession } from "../auth/auth.types.js";

import type {
  updateUserProfileSchema,
  assignUserRoleSchema,
} from "./user.schema.js";

import type { z } from "zod";

export type AuthUser = AuthSession["user"];

export type UpdateUserProfileInput = z.infer<
  typeof updateUserProfileSchema
>;

export type AssignUserRoleInput = z.infer<
  typeof assignUserRoleSchema
>;