import { z } from "zod";
import { paginationQuerySchema } from "../../common/utils/pagination.js";

export const createCategorySchema = z.object({
  name: z.string().trim().min(1, "Category name is required").max(100),
  description: z.string().trim().max(1000).nullable().optional(),
});

export const updateCategorySchema = z
  .object({
    name: z.string().trim().min(1, "Category name cannot be empty").max(100).optional(),
    description: z.string().trim().max(1000).nullable().optional(),
  })
  .refine((data) => data.name !== undefined || data.description !== undefined, {
    message: "At least one field must be provided",
  });

export const listCategoriesQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
  sortBy: z.enum(["name", "createdAt"]).default("name"),
  sortOrder: z.enum(["asc", "desc"]).default("asc"),
});
