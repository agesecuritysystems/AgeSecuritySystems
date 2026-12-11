import type { RequestHandler } from "express";

import { idParamSchema, validateRequest } from "../../common/utils/validate.js";
import {
  createProductSchema,
  updateProductSchema,
  listProductsQuerySchema,
  productSkuParamSchema,
  productIdParamSchema,
  productImageParamsSchema,
  productImageInputSchema,
  updateProductImageSchema,
  reorderProductImagesSchema,
} from "./product.schema.js";

export const validateListProducts: RequestHandler = validateRequest({
  query: listProductsQuerySchema,
});

export const validateProductId: RequestHandler = validateRequest({
  params: idParamSchema,
});

export const validateProductSku: RequestHandler = validateRequest({
  params: productSkuParamSchema,
});

export const validateCreateProduct: RequestHandler = validateRequest({
  body: createProductSchema,
});

export const validateUpdateProduct: RequestHandler = validateRequest({
  params: idParamSchema,
  body: updateProductSchema,
});

export const validateProductNestedId: RequestHandler = validateRequest({
  params: productIdParamSchema,
});

export const validateCreateProductImage: RequestHandler = validateRequest({
  params: productIdParamSchema,
  body: productImageInputSchema,
});

export const validateProductImageParams: RequestHandler = validateRequest({
  params: productImageParamsSchema,
});

export const validateUpdateProductImage: RequestHandler = validateRequest({
  params: productImageParamsSchema,
  body: updateProductImageSchema,
});

export const validateReorderProductImages: RequestHandler = validateRequest({
  params: productIdParamSchema,
  body: reorderProductImagesSchema,
});
