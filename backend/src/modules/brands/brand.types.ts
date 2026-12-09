import type { z } from "zod";

import type {
  createBrandSchema,
  updateBrandSchema,
  listBrandsQuerySchema,
} from "./brand.schema.js";

export type CreateBrandInput = z.infer<typeof createBrandSchema>;
export type UpdateBrandInput = z.infer<typeof updateBrandSchema>;
export type ListBrandsQuery = z.infer<typeof listBrandsQuerySchema>;
