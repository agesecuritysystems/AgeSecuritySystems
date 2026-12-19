import type { RequestHandler } from "express";

import type { AuthSession } from "../auth/auth.types.js";

import {
    getCurrentUser,
    updateUserProfile,
    getAllUsers,
    getUserById,
    assignUserRole,
    revokeUserRole,
} from "./user.service.js";
import type { UserRole } from "../../../generated/prisma/enums";

// Get logged-in user's profile
export const getMyProfile: RequestHandler = async (
    req,
    res,
) => {
    const session = res.locals.auth as AuthSession;

    const user = await getCurrentUser(session.user.id);

    if (!user) {
        res.status(404).json({
            success: false,
            message: "User not found",
        });
        return;
    }

    res.status(200).json({
        success: true,
        data: user,
    });
};

// Update logged-in user's profile
export const updateMyProfile: RequestHandler = async (
    req,
    res,
) => {
    const session = res.locals.auth as AuthSession;

    const user = await updateUserProfile(
        session.user.id,
        req.body,
    );

    res.status(200).json({
        success: true,
        message: "Profile updated successfully",
        data: user,
    });
};

// Get all users (admin)
export const listUsers: RequestHandler = async (
    req,
    res,
) => {
    const users = await getAllUsers();

    res.status(200).json({
        success: true,
        count: users.length,
        data: users,
    });
};

// Get user by ID (admin)
export const getUser: RequestHandler = async (
    req,
    res,
) => {

    const userId = req.params.id
    if (typeof userId !== "string") {
        res.status(400).json({
            success: false,
            message: "Invalid user ID",
        });
        return;
    }
    const user = await getUserById(userId);

    if (!user) {
        res.status(404).json({
            success: false,
            message: "User not found",
        });
        return;
    }

    res.status(200).json({
        success: true,
        data: user,
    });
};

// Assign role to user (admin)
export const updateUserRole: RequestHandler = async (
    req,
    res,
) => {
    const userId = req.params.id
    if (typeof userId !== "string") {
        res.status(400).json({
            success: false,
            message: "Invalid user ID",
        });
        return;
    }
    const assignment = await assignUserRole(
        userId,
        req.body,
    );

    res.status(200).json({
        success: true,
        message: "User role assigned successfully",
        data: assignment,
    });
};

// Revoke role from user (admin)
export const deleteUserRole: RequestHandler = async (
    _req,
    res,
) => {
    const session = res.locals.auth as AuthSession;
    const { id, role } = res.locals.roleParams as {
        id: string;
        role: UserRole;
    };

    const remainingRoles = await revokeUserRole(
        session.user.id,
        id,
        role,
    );

    res.status(200).json({
        success: true,
        message: "User role revoked successfully",
        data: remainingRoles,
    });
};