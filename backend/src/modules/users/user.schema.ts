import { z } from "zod";

// Update logged-in user's profile
export const updateUserProfileSchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),
    image: z.string().url().nullable().optional(),
  })
  .refine(
    (data) => data.name !== undefined || data.image !== undefined,
    {
      message: "At least one field must be provided",
    },
  );

// Assign a role to a user
export const userRoleEnum = z.enum(["CUSTOMER", "DEALER", "STAFF", "ADMIN"]);

export const assignUserRoleSchema = z.object({
  role: userRoleEnum,
});

// Route param schema for revoking a role from a user
export const roleParamSchema = z.object({
  id: z.string().min(1),
  role: userRoleEnum,
});