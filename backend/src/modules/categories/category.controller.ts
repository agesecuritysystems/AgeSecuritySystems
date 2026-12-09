import type { RequestHandler } from "express";

import { getValidatedParams, getValidatedQuery } from "../../common/utils/validate.js";
import * as categoryService from "./category.service.js";
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
  ListCategoriesQuery,
} from "./category.types.js";

export const listCategories: RequestHandler = async (_req, res) => {
  const query = getValidatedQuery<ListCategoriesQuery>(res);
  const result = await categoryService.listCategories(query);

  res.status(200).json({
    success: true,
    message: "Categories retrieved successfully",
    data: result.items,
    pagination: result.pagination,
  });
};

export const getCategory: RequestHandler = async (_req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  const category = await categoryService.getCategoryById(id);

  res.status(200).json({
    success: true,
    message: "Category retrieved successfully",
    data: category,
  });
};

export const createCategory: RequestHandler = async (req, res) => {
  const body = req.body as CreateCategoryInput;
  const category = await categoryService.createCategory(body);

  res.status(201).json({
    success: true,
    message: "Category created successfully",
    data: category,
  });
};

export const updateCategory: RequestHandler = async (req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  const body = req.body as UpdateCategoryInput;
  const category = await categoryService.updateCategory(id, body);

  res.status(200).json({
    success: true,
    message: "Category updated successfully",
    data: category,
  });
};

export const deleteCategory: RequestHandler = async (_req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  await categoryService.deleteCategory(id);

  res.status(200).json({
    success: true,
    message: "Category deleted successfully",
  });
};
