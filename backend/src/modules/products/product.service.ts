import { prisma } from "../../common/config/db/prisma.js";
import AppError  from "../../common/utils/api-error.js";
import { buildPaginationMeta } from "../../common/utils/pagination.js";
import type { Prisma } from "../../../generated/prisma/client";
import type {
  CreateProductInput,
  UpdateProductInput,
  ListProductsQuery,
  CreateProductImageInput,
  UpdateProductImageInput,
  ReorderProductImagesInput,
} from "./product.types.js";

const imageSelect = {
  id: true,
  productId: true,
  url: true,
  altText: true,
  sortOrder: true,
  createdAt: true,
} satisfies Prisma.ProductImageSelect;

const publicProductSelect = {
  id: true,
  sku: true,
  name: true,
  description: true,
  status: true,
  categoryId: true,
  brandId: true,
  sellingPrice: true,
  gstRate: true,
  createdAt: true,
  updatedAt: true,
  category: {
    select: {
      id: true,
      name: true,
    },
  },
  brand: {
    select: {
      id: true,
      name: true,
    },
  },
  images: {
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: imageSelect,
  },
} satisfies Prisma.ProductSelect;

const adminProductSelect = {
  ...publicProductSelect,
  costPrice: true,
} satisfies Prisma.ProductSelect;

const getProductSelect = (isAdmin: boolean) => {
  return isAdmin ? adminProductSelect : publicProductSelect;
};

const ensureUniqueSku = async (sku: string, excludeId?: string) => {
  const existing = await prisma.product.findFirst({
    where: {
      sku: {
        equals: sku,
        mode: "insensitive",
      },
      ...(excludeId !== undefined && { id: { not: excludeId } }),
    },
    select: { id: true },
  });

  if (existing) {
    throw new AppError(409, "A product with this SKU already exists");
  }
};

const ensureCategoryExists = async (categoryId: string | null | undefined) => {
  if (!categoryId) {
    return;
  }
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    select: { id: true },
  });
  if (!category) {
    throw new AppError(404, "Category not found");
  }
};

const ensureBrandExists = async (brandId: string | null | undefined) => {
  if (!brandId) {
    return;
  }
  const brand = await prisma.brand.findUnique({
    where: { id: brandId },
    select: { id: true },
  });
  if (!brand) {
    throw new AppError(404, "Brand not found");
  }
};

const ensureProductExists = async (productId: string) => {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true, status: true },
  });
  if (!product) {
    throw new AppError(404, "Product not found");
  }
  return product;
};

export const listProducts = async (query: ListProductsQuery, isAdmin: boolean) => {
  const {
    page,
    limit,
    search,
    categoryId,
    brandId,
    status,
    minPrice,
    maxPrice,
    sortBy,
    sortOrder,
  } = query;

  const skip = (page - 1) * limit;

  const where: Prisma.ProductWhereInput = {
    // Only admins can view INACTIVE or DISCONTINUED products
    ...(!isAdmin
      ? { status: "ACTIVE" }
      : status !== undefined
        ? { status }
        : {}),
    ...(categoryId !== undefined && { categoryId }),
    ...(brandId !== undefined && { brandId }),
    ...(search !== undefined &&
      search.length > 0 && {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { sku: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
        ],
      }),
    ...((minPrice !== undefined || maxPrice !== undefined) && {
      sellingPrice: {
        ...(minPrice !== undefined && { gte: minPrice }),
        ...(maxPrice !== undefined && { lte: maxPrice }),
      },
    }),
  };

  const select = getProductSelect(isAdmin);

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      select,
    }),
    prisma.product.count({ where }),
  ]);

  return {
    items,
    pagination: buildPaginationMeta(page, limit, total),
  };
};

export const getProductById = async (id: string, isAdmin: boolean) => {
  const product = await prisma.product.findFirst({
    where: {
      id,
      ...(!isAdmin && { status: "ACTIVE" }),
    },
    select: getProductSelect(isAdmin),
  });

  if (!product) {
    throw new AppError(404, "Product not found");
  }

  return product;
};

export const getProductBySku = async (sku: string, isAdmin: boolean) => {
  const product = await prisma.product.findFirst({
    where: {
      sku: {
        equals: sku,
        mode: "insensitive",
      },
      ...(!isAdmin && { status: "ACTIVE" }),
    },
    select: getProductSelect(isAdmin),
  });

  if (!product) {
    throw new AppError(404, "Product not found");
  }

  return product;
};

export const createProduct = async (data: CreateProductInput) => {
  await Promise.all([
    ensureUniqueSku(data.sku),
    ensureCategoryExists(data.categoryId),
    ensureBrandExists(data.brandId),
  ]);

  return prisma.$transaction(async (tx) => {
    const created = await tx.product.create({
      data: {
        sku: data.sku,
        name: data.name,
        status: data.status,
        gstRate: data.gstRate,
        ...(data.description !== undefined && { description: data.description }),
        ...(data.categoryId !== undefined && { categoryId: data.categoryId }),
        ...(data.brandId !== undefined && { brandId: data.brandId }),
        ...(data.costPrice !== undefined && { costPrice: data.costPrice }),
        ...(data.sellingPrice !== undefined && { sellingPrice: data.sellingPrice }),
        ...(data.images !== undefined &&
          data.images.length > 0 && {
            images: {
              create: data.images.map((img, index) => ({
                url: img.url,
                sortOrder: img.sortOrder ?? index,
                ...(img.altText !== undefined && { altText: img.altText }),
              })),
            },
          }),
      },
      select: adminProductSelect,
    });

    return created;
  });
};

export const updateProduct = async (id: string, data: UpdateProductInput) => {
  await ensureProductExists(id);

  await Promise.all([
    data.sku !== undefined ? ensureUniqueSku(data.sku, id) : Promise.resolve(),
    data.categoryId !== undefined
      ? ensureCategoryExists(data.categoryId)
      : Promise.resolve(),
    data.brandId !== undefined ? ensureBrandExists(data.brandId) : Promise.resolve(),
  ]);

  return prisma.product.update({
    where: { id },
    data: {
      ...(data.sku !== undefined && { sku: data.sku }),
      ...(data.name !== undefined && { name: data.name }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.status !== undefined && { status: data.status }),
      ...(data.categoryId !== undefined && { categoryId: data.categoryId }),
      ...(data.brandId !== undefined && { brandId: data.brandId }),
      ...(data.costPrice !== undefined && { costPrice: data.costPrice }),
      ...(data.sellingPrice !== undefined && { sellingPrice: data.sellingPrice }),
      ...(data.gstRate !== undefined && { gstRate: data.gstRate }),
    },
    select: adminProductSelect,
  });
};

export const deleteProduct = async (id: string) => {
  await ensureProductExists(id);

  const [inventory, stockMovement, orderItem, invoiceItem] = await Promise.all([
    prisma.inventory.findUnique({ where: { productId: id }, select: { id: true } }),
    prisma.stockMovement.findFirst({ where: { productId: id }, select: { id: true } }),
    prisma.salesOrderItem.findFirst({ where: { productId: id }, select: { id: true } }),
    prisma.invoiceItem.findFirst({ where: { productId: id }, select: { id: true } }),
  ]);

  if (inventory || stockMovement || orderItem || invoiceItem) {
    throw new AppError(
      409,
      "Cannot delete product because it is referenced by inventory, stock movements, orders, or invoices. Set status to INACTIVE or DISCONTINUED instead.",
    );
  }

  await prisma.product.delete({
    where: { id },
  });
};

// ==========================================
// PRODUCT IMAGES
// ==========================================

export const listProductImages = async (productId: string, isAdmin: boolean) => {
  const product = await ensureProductExists(productId);
  if (!isAdmin && product.status !== "ACTIVE") {
    throw new AppError(404, "Product not found");
  }

  return prisma.productImage.findMany({
    where: { productId },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: imageSelect,
  });
};

export const addProductImage = async (
  productId: string,
  data: CreateProductImageInput,
) => {
  await ensureProductExists(productId);

  return prisma.productImage.create({
    data: {
      productId,
      url: data.url,
      ...(data.altText !== undefined && { altText: data.altText }),
      ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
    },
    select: imageSelect,
  });
};

export const updateProductImage = async (
  productId: string,
  imageId: string,
  data: UpdateProductImageInput,
) => {
  const existing = await prisma.productImage.findFirst({
    where: { id: imageId, productId },
    select: { id: true },
  });

  if (!existing) {
    throw new AppError(404, "Product image not found");
  }

  return prisma.productImage.update({
    where: { id: imageId },
    data: {
      ...(data.url !== undefined && { url: data.url }),
      ...(data.altText !== undefined && { altText: data.altText }),
      ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
    },
    select: imageSelect,
  });
};

export const reorderProductImages = async (
  productId: string,
  data: ReorderProductImagesInput,
) => {
  await ensureProductExists(productId);

  const existingImages = await prisma.productImage.findMany({
    where: {
      productId,
      id: { in: data.imageIds },
    },
    select: { id: true },
  });

  if (existingImages.length !== data.imageIds.length) {
    throw new AppError(400, "One or more image IDs do not belong to this product");
  }

  await prisma.$transaction(
    data.imageIds.map((imageId, index) =>
      prisma.productImage.update({
        where: { id: imageId },
        data: { sortOrder: index },
      }),
    ),
  );

  return prisma.productImage.findMany({
    where: { productId },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: imageSelect,
  });
};

export const deleteProductImage = async (productId: string, imageId: string) => {
  const existing = await prisma.productImage.findFirst({
    where: { id: imageId, productId },
    select: { id: true },
  });

  if (!existing) {
    throw new AppError(404, "Product image not found");
  }

  await prisma.productImage.delete({
    where: { id: imageId },
  });
};
