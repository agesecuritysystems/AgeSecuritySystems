import type { RequestHandler } from "express";

import { getValidatedParams, getValidatedQuery } from "../../common/utils/validate.js";
import * as brandService from "./brand.service.js";
import type {
  CreateBrandInput,
  UpdateBrandInput,
  ListBrandsQuery,
} from "./brand.types.js";

export const listBrands: RequestHandler = async (_req, res) => {
  const query = getValidatedQuery<ListBrandsQuery>(res);
  const result = await brandService.listBrands(query);

  res.status(200).json({
    success: true,
    message: "Brands retrieved successfully",
    data: result.items,
    pagination: result.pagination,
  });
};

export const getBrand: RequestHandler = async (_req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  const brand = await brandService.getBrandById(id);

  res.status(200).json({
    success: true,
    message: "Brand retrieved successfully",
    data: brand,
  });
};

export const createBrand: RequestHandler = async (req, res) => {
  const body = req.body as CreateBrandInput;
  const brand = await brandService.createBrand(body);

  res.status(201).json({
    success: true,
    message: "Brand created successfully",
    data: brand,
  });
};

export const updateBrand: RequestHandler = async (req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  const body = req.body as UpdateBrandInput;
  const brand = await brandService.updateBrand(id, body);

  res.status(200).json({
    success: true,
    message: "Brand updated successfully",
    data: brand,
  });
};

export const deleteBrand: RequestHandler = async (_req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  await brandService.deleteBrand(id);

  res.status(200).json({
    success: true,
    message: "Brand deleted successfully",
  });
};
