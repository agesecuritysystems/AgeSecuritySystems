import { prisma } from "../../common/config/db/prisma.js";

import type {
  UpdateUserProfileInput,
  AssignUserRoleInput,
} from "./user.types.js";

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

// Assign a role to a user (admin)
export const assignUserRole = async (
  userId: string,
  data: AssignUserRoleInput,
) => {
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