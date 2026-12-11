import type { z } from "zod";

import type {
  listInventoryQuerySchema,
  listStockMovementsQuerySchema,
  openingStockSchema,
  adjustStockSchema,
  recordStockMovementSchema,
  updateReorderLevelSchema,
} from "./inventory.schema.js";

export type ListInventoryQuery = z.infer<typeof listInventoryQuerySchema>;
export type ListStockMovementsQuery = z.infer<typeof listStockMovementsQuerySchema>;
export type OpeningStockInput = z.infer<typeof openingStockSchema>;
export type AdjustStockInput = z.infer<typeof adjustStockSchema>;
export type RecordStockMovementInput = z.infer<typeof recordStockMovementSchema>;
export type UpdateReorderLevelInput = z.infer<typeof updateReorderLevelSchema>;
