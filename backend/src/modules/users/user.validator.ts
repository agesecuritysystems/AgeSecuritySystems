import type { RequestHandler } from "express";

import {
  updateUserProfileSchema,
  assignUserRoleSchema,
} from "./user.schema.js";

export const validateUpdateUserProfile: RequestHandler = (
  req,
  res,
  next,
) => {
  const result = updateUserProfileSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({
      success: false,
      message: "Invalid profile data",
      errors: result.error.issues,
    });
    return;
  }

  req.body = result.data;
  next();
};

export const validateAssignUserRole: RequestHandler = (
  req,
  res,
  next,
) => {
  const result = assignUserRoleSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({
      success: false,
      message: "Invalid role data",
      errors: result.error.issues,
    });
    return;
  }

  req.body = result.data;
  next();
};