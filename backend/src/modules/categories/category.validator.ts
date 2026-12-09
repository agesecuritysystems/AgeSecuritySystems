import type { RequestHandler } from "express";

import { idParamSchema, validateRequest } from "../../common/utils/validate.js";
import {
  createCategorySchema,
  updateCategorySchema,
  listCategoriesQuerySchema,
} from "./category.schema.js";

export const validateListCategories: RequestHandler = validateRequest({
  query: listCategoriesQuerySchema,
});

export const validateCategoryId: RequestHandler = validateRequest({
  params: idParamSchema,
});

export const validateCreateCategory: RequestHandler = validateRequest({
  body: createCategorySchema,
});

export const validateUpdateCategory: RequestHandler = validateRequest({
  params: idParamSchema,
  body: updateCategorySchema,
});
