import { prisma } from "../../common/config/db/prisma.js";
import type { UpdateProfileInput } from "./auth.schema.js";

// Get the current user's profile
export const getCurrentUser = async (userId: string) => {
  return prisma.user.findUnique({
    where: {
      id: userId,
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

// Update the current user's profile
export const updateUserProfile = async (
  userId: string,
  data: UpdateProfileInput,
) => {
  return prisma.user.update({
    where: {
      id: userId,
    },

    data:{
     ...(data.name !== undefined && { name: data.name}),
     ...(data.image !== undefined && {image: data.image})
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
