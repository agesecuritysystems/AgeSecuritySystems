import { Router } from "express";

import {
    requireAuth,
    requireRole,
} from "../auth/auth.middleware.js";

import {
    validateUpdateUserProfile,
    validateAssignUserRole,
    validateRoleParams,
} from "./user.validator.js";

import {
    getMyProfile,
    updateMyProfile,
    listUsers,
    getUser,
    updateUserRole,
    deleteUserRole,
} from "./user.controller.js";

const router: Router = Router();

// Logged-in user's own profile
router.get("/me", requireAuth, getMyProfile);

router.patch(
    "/me",
    requireAuth,
    validateUpdateUserProfile,
    updateMyProfile,
);

// Admin-only user management
router.get(
    "/",
    requireAuth,
    requireRole("ADMIN"),
    listUsers,
);

router.get(
    "/:id",
    requireAuth,
    requireRole("ADMIN"),
    getUser,
);

router.patch(
    "/:id/role",
    requireAuth,
    requireRole("ADMIN"),
    validateAssignUserRole,
    updateUserRole,
);

router.delete(
    "/:id/role/:role",
    requireAuth,
    requireRole("ADMIN"),
    validateRoleParams,
    deleteUserRole,
);

export default router;