import { z } from "zod";
import { paginationQuerySchema } from "../../common/utils/pagination.js";

export const createBrandSchema = z.object({
  name: z.string().trim().min(1, "Brand name is required").max(100),
});

export const updateBrandSchema = z.object({
  name: z.string().trim().min(1, "Brand name cannot be empty").max(100),
});

export const listBrandsQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
  sortBy: z.enum(["name", "createdAt"]).default("name"),
  sortOrder: z.enum(["asc", "desc"]).default("asc"),
});
