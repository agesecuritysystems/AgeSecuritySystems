import type { RequestHandler } from "express";

import { idParamSchema, validateRequest } from "../../common/utils/validate.js";
import {
  createBrandSchema,
  updateBrandSchema,
  listBrandsQuerySchema,
} from "./brand.schema.js";

export const validateListBrands: RequestHandler = validateRequest({
  query: listBrandsQuerySchema,
});

export const validateBrandId: RequestHandler = validateRequest({
  params: idParamSchema,
});

export const validateCreateBrand: RequestHandler = validateRequest({
  body: createBrandSchema,
});

export const validateUpdateBrand: RequestHandler = validateRequest({
  params: idParamSchema,
  body: updateBrandSchema,
});
