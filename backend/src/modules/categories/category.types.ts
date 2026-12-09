import type { z } from "zod";

import type {
  createCategorySchema,
  updateCategorySchema,
  listCategoriesQuerySchema,
} from "./category.schema.js";

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type ListCategoriesQuery = z.infer<typeof listCategoriesQuerySchema>;
