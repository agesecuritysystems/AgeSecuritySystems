import type { RequestHandler } from "express";

import { validateRequest } from "../../common/utils/validate.js";
import {
  productIdParamSchema,
  listInventoryQuerySchema,
  listStockMovementsQuerySchema,
  openingStockSchema,
  adjustStockSchema,
  recordStockMovementSchema,
  updateReorderLevelSchema,
} from "./inventory.schema.js";

export const validateListInventory: RequestHandler = validateRequest({
  query: listInventoryQuerySchema,
});

export const validateListStockMovements: RequestHandler = validateRequest({
  query: listStockMovementsQuerySchema,
});

export const validateInventoryProductId: RequestHandler = validateRequest({
  params: productIdParamSchema,
});

export const validateOpeningStock: RequestHandler = validateRequest({
  params: productIdParamSchema,
  body: openingStockSchema,
});

export const validateAdjustStock: RequestHandler = validateRequest({
  params: productIdParamSchema,
  body: adjustStockSchema,
});

export const validateRecordStockMovement: RequestHandler = validateRequest({
  params: productIdParamSchema,
  body: recordStockMovementSchema,
});

export const validateUpdateReorderLevel: RequestHandler = validateRequest({
  params: productIdParamSchema,
  body: updateReorderLevelSchema,
});
