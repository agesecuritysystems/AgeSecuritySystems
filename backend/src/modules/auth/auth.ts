import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";

import { prisma } from "../../common/config/db/prisma.js";

const DEFAULT_USER_ROLE = "CUSTOMER" as const;

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),

  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,

  trustedOrigins: [
    process.env.FRONTEND_URL!,
  ],

  emailAndPassword: {
    enabled: true,
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },

  // Always assign the default CUSTOMER role on signup (email or OAuth).
  // Only ADMIN can assign or change roles via /api/v1/users/:id/role.
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await prisma.userRoleAssignment.upsert({
            where: {
              userId_role: {
                userId: user.id,
                role: DEFAULT_USER_ROLE,
              },
            },
            update: {},
            create: {
              userId: user.id,
              role: DEFAULT_USER_ROLE,
            },
          });
        },
      },
    },
  },
});