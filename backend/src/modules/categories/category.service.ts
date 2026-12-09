import { prisma } from "../../common/config/db/prisma.js";
import AppError  from "../../common/utils/api-error.js";
import { buildPaginationMeta } from "../../common/utils/pagination.js";
import type { Prisma } from "../../../generated/prisma/client";
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
  ListCategoriesQuery,
} from "./category.types.js";

const categorySelect = {
  id: true,
  name: true,
  description: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: {
      products: true,
    },
  },
} satisfies Prisma.CategorySelect;

const ensureUniqueCategoryName = async (name: string, excludeId?: string) => {
  const existing = await prisma.category.findFirst({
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
    throw new AppError(409, "A category with this name already exists");
  }
};

export const listCategories = async (query: ListCategoriesQuery) => {
  const { page, limit, search, sortBy, sortOrder } = query;
  const skip = (page - 1) * limit;

  const where: Prisma.CategoryWhereInput = search
    ? {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
        ],
      }
    : {};

  const [items, total] = await Promise.all([
    prisma.category.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      select: categorySelect,
    }),
    prisma.category.count({ where }),
  ]);

  return {
    items,
    pagination: buildPaginationMeta(page, limit, total),
  };
};

export const getCategoryById = async (id: string) => {
  const category = await prisma.category.findUnique({
    where: { id },
    select: categorySelect,
  });

  if (!category) {
    throw new AppError(404, "Category not found");
  }

  return category;
};

export const createCategory = async (data: CreateCategoryInput) => {
  await ensureUniqueCategoryName(data.name);

  return prisma.category.create({
    data: {
      name: data.name,
      ...(data.description !== undefined && { description: data.description }),
    },
    select: categorySelect,
  });
};

export const updateCategory = async (id: string, data: UpdateCategoryInput) => {
  await getCategoryById(id);

  if (data.name !== undefined) {
    await ensureUniqueCategoryName(data.name, id);
  }

  return prisma.category.update({
    where: { id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.description !== undefined && { description: data.description }),
    },
    select: categorySelect,
  });
};

export const deleteCategory = async (id: string) => {
  await getCategoryById(id);

  await prisma.category.delete({
    where: { id },
  });
};
