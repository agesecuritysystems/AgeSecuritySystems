import type { RequestHandler, Response } from "express";

import { getValidatedParams, getValidatedQuery } from "../../common/utils/validate.js";
import { hasAnyRole } from "../auth/auth.middleware.js";
import type { AuthSession } from "../auth/auth.types.js";
import * as productService from "./product.service.js";
import type {
  CreateProductInput,
  UpdateProductInput,
  ListProductsQuery,
  CreateProductImageInput,
  UpdateProductImageInput,
  ReorderProductImagesInput,
} from "./product.types.js";

const checkIsAdmin = async (res: Response): Promise<boolean> => {
  const session = res.locals.auth as AuthSession | undefined;
  if (!session) {
    return false;
  }
  return hasAnyRole(session.user.id, ["ADMIN"]);
};

export const listProducts: RequestHandler = async (_req, res) => {
  const query = getValidatedQuery<ListProductsQuery>(res);
  const isAdmin = await checkIsAdmin(res);
  const result = await productService.listProducts(query, isAdmin);

  res.status(200).json({
    success: true,
    message: "Products retrieved successfully",
    data: result.items,
    pagination: result.pagination,
  });
};

export const getProduct: RequestHandler = async (_req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  const isAdmin = await checkIsAdmin(res);
  const product = await productService.getProductById(id, isAdmin);

  res.status(200).json({
    success: true,
    message: "Product retrieved successfully",
    data: product,
  });
};

export const getProductBySku: RequestHandler = async (_req, res) => {
  const { sku } = getValidatedParams<{ sku: string }>(res);
  const isAdmin = await checkIsAdmin(res);
  const product = await productService.getProductBySku(sku, isAdmin);

  res.status(200).json({
    success: true,
    message: "Product retrieved successfully",
    data: product,
  });
};

export const createProduct: RequestHandler = async (req, res) => {
  const body = req.body as CreateProductInput;
  const product = await productService.createProduct(body);

  res.status(201).json({
    success: true,
    message: "Product created successfully",
    data: product,
  });
};

export const updateProduct: RequestHandler = async (req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  const body = req.body as UpdateProductInput;
  const product = await productService.updateProduct(id, body);

  res.status(200).json({
    success: true,
    message: "Product updated successfully",
    data: product,
  });
};

export const deleteProduct: RequestHandler = async (_req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  await productService.deleteProduct(id);

  res.status(200).json({
    success: true,
    message: "Product deleted successfully",
  });
};

// ==========================================
// PRODUCT IMAGES
// ==========================================

export const listProductImages: RequestHandler = async (_req, res) => {
  const { productId } = getValidatedParams<{ productId: string }>(res);
  const isAdmin = await checkIsAdmin(res);
  const images = await productService.listProductImages(productId, isAdmin);

  res.status(200).json({
    success: true,
    message: "Product images retrieved successfully",
    data: images,
  });
};

export const addProductImage: RequestHandler = async (req, res) => {
  const { productId } = getValidatedParams<{ productId: string }>(res);
  const body = req.body as CreateProductImageInput;
  const image = await productService.addProductImage(productId, body);

  res.status(201).json({
    success: true,
    message: "Product image added successfully",
    data: image,
  });
};

export const updateProductImage: RequestHandler = async (req, res) => {
  const { productId, imageId } = getValidatedParams<{
    productId: string;
    imageId: string;
  }>(res);
  const body = req.body as UpdateProductImageInput;
  const image = await productService.updateProductImage(productId, imageId, body);

  res.status(200).json({
    success: true,
    message: "Product image updated successfully",
    data: image,
  });
};

export const reorderProductImages: RequestHandler = async (req, res) => {
  const { productId } = getValidatedParams<{ productId: string }>(res);
  const body = req.body as ReorderProductImagesInput;
  const images = await productService.reorderProductImages(productId, body);

  res.status(200).json({
    success: true,
    message: "Product images reordered successfully",
    data: images,
  });
};

export const deleteProductImage: RequestHandler = async (_req, res) => {
  const { productId, imageId } = getValidatedParams<{
    productId: string;
    imageId: string;
  }>(res);
  await productService.deleteProductImage(productId, imageId);

  res.status(200).json({
    success: true,
    message: "Product image deleted successfully",
  });
};
