import type { z } from "zod";

import type {
  createProductSchema,
  updateProductSchema,
  listProductsQuerySchema,
  productImageInputSchema,
  updateProductImageSchema,
  reorderProductImagesSchema,
} from "./product.schema.js";

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;
export type CreateProductImageInput = z.infer<typeof productImageInputSchema>;
export type UpdateProductImageInput = z.infer<typeof updateProductImageSchema>;
export type ReorderProductImagesInput = z.infer<typeof reorderProductImagesSchema>;
