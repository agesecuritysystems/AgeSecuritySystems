import type { RequestHandler } from "express";

import {
  updateUserProfileSchema,
  assignUserRoleSchema,
  roleParamSchema,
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

export const validateRoleParams: RequestHandler = (
  req,
  res,
  next,
) => {
  const result = roleParamSchema.safeParse(req.params);

  if (!result.success) {
    res.status(400).json({
      success: false,
      message: "Invalid user ID or role parameter",
      errors: result.error.issues,
    });
    return;
  }

  res.locals.roleParams = result.data;
  next();
};