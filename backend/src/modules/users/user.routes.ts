import { Router } from "express";

import {
    requireAuth,
    requireRole,
} from "../auth/auth.middleware.js";

import {
    validateUpdateUserProfile,
    validateAssignUserRole,
} from "./user.validator.js";

import {
    getMyProfile,
    updateMyProfile,
    listUsers,
    getUser,
    updateUserRole,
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

export default router;