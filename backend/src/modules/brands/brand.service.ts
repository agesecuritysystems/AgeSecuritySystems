import { prisma } from "../../common/config/db/prisma.js";
import { AppError } from "../../common/utils/api-error.js";
import { buildPaginationMeta } from "../../common/utils/pagination.js";
import type { Prisma } from "../../../generated/prisma/client";
import type {
  CreateBrandInput,
  UpdateBrandInput,
  ListBrandsQuery,
} from "./brand.types.js";

const brandSelect = {
  id: true,
  name: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: {
      products: true,
    },
  },
} satisfies Prisma.BrandSelect;

const ensureUniqueBrandName = async (name: string, excludeId?: string) => {
  const existing = await prisma.brand.findFirst({
    where: {
      name: {
        equals: name,
        mode: "insensitive",
      },
      ...(excludeId !== undefined && { id: { not: excludeId } }),
    },
    select: { id: true },
  });

  if (existing) {
    throw new AppError(409, "A brand with this name already exists");
  }
};

export const listBrands = async (query: ListBrandsQuery) => {
  const { page, limit, search, sortBy, sortOrder } = query;
  const skip = (page - 1) * limit;

  const where: Prisma.BrandWhereInput = search
    ? {
        name: { contains: search, mode: "insensitive" },
      }
    : {};

  const [items, total] = await Promise.all([
    prisma.brand.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      select: brandSelect,
    }),
    prisma.brand.count({ where }),
  ]);

  return {
    items,
    pagination: buildPaginationMeta(page, limit, total),
  };
};

export const getBrandById = async (id: string) => {
  const brand = await prisma.brand.findUnique({
    where: { id },
    select: brandSelect,
  });

  if (!brand) {
    throw new AppError(404, "Brand not found");
  }

  return brand;
};

export const createBrand = async (data: CreateBrandInput) => {
  await ensureUniqueBrandName(data.name);

  return prisma.brand.create({
    data: {
      name: data.name,
    },
    select: brandSelect,
  });
};

export const updateBrand = async (id: string, data: UpdateBrandInput) => {
  await getBrandById(id);
  await ensureUniqueBrandName(data.name, id);

  return prisma.brand.update({
    where: { id },
    data: {
      name: data.name,
    },
    select: brandSelect,
  });
};

export const deleteBrand = async (id: string) => {
  await getBrandById(id);

  await prisma.brand.delete({
    where: { id },
  });
};
