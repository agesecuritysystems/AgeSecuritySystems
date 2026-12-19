import { prisma } from "../../common/config/db/prisma.js";
import ApiError from "../../common/utils/api-error.js";
import type { UserRole } from "../../../generated/prisma/enums";

import type {
  UpdateUserProfileInput,
  AssignUserRoleInput,
} from "./user.types.js";

const DEFAULT_USER_ROLE: UserRole = "CUSTOMER";

// Get logged-in user's profile
export const getCurrentUser = async (userId: string) => {
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      emailVerified: true,
      image: true,
      createdAt: true,
      updatedAt: true,

      roleAssignments: {
        select: {
          role: true,
        },
      },

      customerProfile: {
        select: {
          id: true,
          type: true,
          name: true,
          phone: true,

          dealer: {
            select: {
              id: true,
              status: true,
              creditLimit: true,
            },
          },
        },
      },
    },
  });
};

// Update logged-in user's profile
export const updateUserProfile = async (
  userId: string,
  data: UpdateUserProfileInput,
) => {
  return prisma.user.update({
    where: { id: userId },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.image !== undefined && { image: data.image }),
    },
    select: {
      id: true,
      name: true,
      email: true,
      emailVerified: true,
      image: true,
      updatedAt: true,
    },
  });
};

// Get all registered users (admin)
export const getAllUsers = async () => {
  return prisma.user.findMany({
    take: 50,
    orderBy: {
      createdAt: "desc",
    },
    select: {
      id: true,
      name: true,
      email: true,
      emailVerified: true,
      image: true,
      createdAt: true,

      roleAssignments: {
        select: {
          role: true,
        },
      },
    },
  });
};

// Get a particular user (admin)
export const getUserById = async (userId: string) => {
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      emailVerified: true,
      image: true,
      createdAt: true,
      updatedAt: true,

      roleAssignments: {
        select: {
          role: true,
        },
      },

      customerProfile: {
        select: {
          id: true,
          name: true,
          phone: true,
          type: true,
        },
      },
    },
  });
};

// Assign a role to a user (admin only)
export const assignUserRole = async (
  userId: string,
  data: AssignUserRoleInput,
) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true },
  });

  if (!user) {
    throw ApiError.notFound("User not found");
  }

  return prisma.userRoleAssignment.upsert({
    where: {
      userId_role: {
        userId,
        role: data.role,
      },
    },
    update: {},
    create: {
      userId,
      role: data.role,
    },
  });
};

// Revoke a role from a user (admin only)
export const revokeUserRole = async (
  actorUserId: string,
  targetUserId: string,
  role: UserRole,
) => {
  if (actorUserId === targetUserId && role === "ADMIN") {
    throw ApiError.badRequest("Admins cannot remove their own ADMIN role");
  }

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: targetUserId },
      select: { id: true },
    });

    if (!user) {
      throw ApiError.notFound("User not found");
    }

    await tx.userRoleAssignment.deleteMany({
      where: {
        userId: targetUserId,
        role,
      },
    });

    // Guarantee every user retains at least the default CUSTOMER role
    const remaining = await tx.userRoleAssignment.count({
      where: { userId: targetUserId },
    });

    if (remaining === 0) {
      await tx.userRoleAssignment.create({
        data: {
          userId: targetUserId,
          role: DEFAULT_USER_ROLE,
        },
      });
    }

    return tx.userRoleAssignment.findMany({
      where: { userId: targetUserId },
      select: { role: true },
    });
  });
};