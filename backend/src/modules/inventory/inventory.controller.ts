import type { RequestHandler } from "express";

import { getValidatedParams, getValidatedQuery } from "../../common/utils/validate.js";
import type { AuthSession } from "../auth/auth.types.js";
import * as inventoryService from "./inventory.service.js";
import type {
  ListInventoryQuery,
  ListStockMovementsQuery,
  OpeningStockInput,
  AdjustStockInput,
  RecordStockMovementInput,
  UpdateReorderLevelInput,
} from "./inventory.types.js";

export const listInventory: RequestHandler = async (_req, res) => {
  const query = getValidatedQuery<ListInventoryQuery>(res);
  const result = await inventoryService.listInventory(query);

  res.status(200).json({
    success: true,
    message: "Inventory retrieved successfully",
    data: result.items,
    pagination: result.pagination,
  });
};

export const getProductInventory: RequestHandler = async (_req, res) => {
  const { productId } = getValidatedParams<{ productId: string }>(res);
  const result = await inventoryService.getProductInventory(productId);

  res.status(200).json({
    success: true,
    message: "Product inventory retrieved successfully",
    data: result,
  });
};

export const listStockMovements: RequestHandler = async (_req, res) => {
  const query = getValidatedQuery<ListStockMovementsQuery>(res);
  const result = await inventoryService.listStockMovements(query);

  res.status(200).json({
    success: true,
    message: "Stock movements retrieved successfully",
    data: result.items,
    pagination: result.pagination,
  });
};

export const recordOpeningStock: RequestHandler = async (req, res) => {
  const session = res.locals.auth as AuthSession;
  const { productId } = getValidatedParams<{ productId: string }>(res);
  const body = req.body as OpeningStockInput;
  const result = await inventoryService.recordOpeningStock(
    productId,
    body,
    session.user.id,
  );

  res.status(201).json({
    success: true,
    message: "Opening stock recorded successfully",
    data: result,
  });
};

export const adjustStock: RequestHandler = async (req, res) => {
  const session = res.locals.auth as AuthSession;
  const { productId } = getValidatedParams<{ productId: string }>(res);
  const body = req.body as AdjustStockInput;
  const result = await inventoryService.recordStockMovement(
    productId,
    body,
    session.user.id,
  );

  res.status(201).json({
    success: true,
    message: "Stock adjusted successfully",
    data: result,
  });
};

export const recordStockMovement: RequestHandler = async (req, res) => {
  const session = res.locals.auth as AuthSession;
  const { productId } = getValidatedParams<{ productId: string }>(res);
  const body = req.body as RecordStockMovementInput;
  const result = await inventoryService.recordStockMovement(
    productId,
    body,
    session.user.id,
  );

  res.status(201).json({
    success: true,
    message: "Stock movement recorded successfully",
    data: result,
  });
};

export const updateReorderLevel: RequestHandler = async (req, res) => {
  const { productId } = getValidatedParams<{ productId: string }>(res);
  const body = req.body as UpdateReorderLevelInput;
  const inventory = await inventoryService.updateReorderLevel(productId, body);

  res.status(200).json({
    success: true,
    message: "Reorder level updated successfully",
    data: inventory,
  });
};
