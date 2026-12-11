import { z } from "zod";
import { createDecimalSchema } from "../../common/utils/decimal.js";
import { paginationQuerySchema } from "../../common/utils/pagination.js";

const httpUrlSchema = z
  .string()
  .trim()
  .url("Image URL must be a valid URL")
  .max(2000)
  .refine(
    (url) => url.startsWith("http://") || url.startsWith("https://"),
    "Image URL must use http or https protocol",
  );

export const productStatusEnum = z.enum(["ACTIVE", "INACTIVE", "DISCONTINUED"]);

export const productImageInputSchema = z.object({
  url: httpUrlSchema,
  altText: z.string().trim().max(255).nullable().optional(),
  sortOrder: z.number().int().min(0).max(10000).optional(),
});

export const createProductSchema = z.object({
  sku: z.string().trim().min(1, "SKU is required").max(100),
  name: z.string().trim().min(1, "Product name is required").max(200),
  description: z.string().trim().max(5000).nullable().optional(),
  status: productStatusEnum.default("ACTIVE"),
  categoryId: z.string().trim().min(1).nullable().optional(),
  brandId: z.string().trim().min(1).nullable().optional(),
  costPrice: createDecimalSchema({
    label: "costPrice",
    min: 0,
    max: 9999999999.99,
  }).optional(),
  sellingPrice: createDecimalSchema({
    label: "sellingPrice",
    min: 0,
    max: 9999999999.99,
  }).optional(),
  gstRate: createDecimalSchema({
    label: "gstRate",
    min: 0,
    max: 100,
  }),
  images: z.array(productImageInputSchema).max(20).optional(),
});

export const updateProductSchema = z
  .object({
    sku: z.string().trim().min(1, "SKU cannot be empty").max(100).optional(),
    name: z.string().trim().min(1, "Product name cannot be empty").max(200).optional(),
    description: z.string().trim().max(5000).nullable().optional(),
    status: productStatusEnum.optional(),
    categoryId: z.string().trim().min(1).nullable().optional(),
    brandId: z.string().trim().min(1).nullable().optional(),
    costPrice: createDecimalSchema({
      label: "costPrice",
      min: 0,
      max: 9999999999.99,
    }).optional(),
    sellingPrice: createDecimalSchema({
      label: "sellingPrice",
      min: 0,
      max: 9999999999.99,
    }).optional(),
    gstRate: createDecimalSchema({
      label: "gstRate",
      min: 0,
      max: 100,
    }).optional(),
  })
  .refine(
    (data) =>
      data.sku !== undefined ||
      data.name !== undefined ||
      data.description !== undefined ||
      data.status !== undefined ||
      data.categoryId !== undefined ||
      data.brandId !== undefined ||
      data.costPrice !== undefined ||
      data.sellingPrice !== undefined ||
      data.gstRate !== undefined,
    {
      message: "At least one field must be provided",
    },
  );

export const listProductsQuerySchema = paginationQuerySchema
  .extend({
    search: z.string().trim().max(100).optional(),
    categoryId: z.string().trim().min(1).optional(),
    brandId: z.string().trim().min(1).optional(),
    status: productStatusEnum.optional(),
    minPrice: createDecimalSchema({ label: "minPrice", min: 0 }).optional(),
    maxPrice: createDecimalSchema({ label: "maxPrice", min: 0 }).optional(),
    sortBy: z.enum(["name", "sellingPrice", "createdAt", "updatedAt"]).default("createdAt"),
    sortOrder: z.enum(["asc", "desc"]).default("desc"),
  })
  .refine(
    (data) => {
      if (data.minPrice !== undefined && data.maxPrice !== undefined) {
        return Number(data.minPrice) <= Number(data.maxPrice);
      }
      return true;
    },
    {
      message: "minPrice cannot be greater than maxPrice",
    },
  );

export const productSkuParamSchema = z.object({
  sku: z.string().trim().min(1, "SKU is required"),
});

export const productIdParamSchema = z.object({
  productId: z.string().trim().min(1, "Product ID is required"),
});

export const productImageParamsSchema = z.object({
  productId: z.string().trim().min(1, "Product ID is required"),
  imageId: z.string().trim().min(1, "Image ID is required"),
});

export const updateProductImageSchema = z
  .object({
    url: httpUrlSchema.optional(),
    altText: z.string().trim().max(255).nullable().optional(),
    sortOrder: z.number().int().min(0).max(10000).optional(),
  })
  .refine(
    (data) =>
      data.url !== undefined ||
      data.altText !== undefined ||
      data.sortOrder !== undefined,
    {
      message: "At least one field must be provided",
    },
  );

export const reorderProductImagesSchema = z.object({
  imageIds: z
    .array(z.string().trim().min(1))
    .min(1, "At least one image ID is required")
    .max(50)
    .refine(
      (ids) => new Set(ids).size === ids.length,
      "imageIds must not contain duplicates",
    ),
});
