import type { RequestHandler } from "express";
import { fromNodeHeaders } from "better-auth/node";

import { auth } from "./auth.js";
import { prisma } from "../../common/config/db/prisma.js";

import type { AuthSession, AppRole } from "./auth.types.js";

// Check whether a user has any of the allowed roles
export const hasAnyRole = async (
    userId: string,
    allowedRoles: AppRole[],
): Promise<boolean> => {
    const assignment = await prisma.userRoleAssignment.findFirst({
        where: {
            userId,
            role: {
                in: allowedRoles,
            },
        },
        select: { id: true },
    });

    return assignment !== null;
};

// Attach session if authenticated, without rejecting anonymous callers
export const optionalAuth: RequestHandler = async (req, res, next) => {
    const session = await auth.api.getSession({
        headers: fromNodeHeaders(req.headers),
    });

    if (session) {
        res.locals.auth = session;
    }

    next();
};

// Check whether the user is authenticated
export const requireAuth: RequestHandler = async (req, res, next) => {
    const session = await auth.api.getSession({
        headers: fromNodeHeaders(req.headers),
    });

    if (!session) {
        res.status(401).json({
            success: false,
            message: "Authentication required",
        });
        return;
    }

    // Store session for use in controllers and other middleware
    res.locals.auth = session;

    next();
}


// Check whether the authenticated user has the required role
export const requireRole = (...allowedRoles: AppRole[]): RequestHandler => {
    return async (req, res, next) => {
        const session = res.locals.auth as AuthSession | undefined;

        if (!session) {
            res.status(401).json({
                success: false,
                message: "Authentication required",
            });
            return;
        }

        const authorized = await hasAnyRole(session.user.id, allowedRoles);

        if (!authorized) {
            res.status(403).json({
                success: false,
                message: "You do not have permission to access this resource",
            });
            return;
        }
        next();
    }

}


