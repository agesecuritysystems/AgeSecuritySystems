import { Router } from "express";

import { requireAuth, requireRole } from "../auth/auth.middleware.js";
import {
  validateListInventory,
  validateListStockMovements,
  validateInventoryProductId,
  validateOpeningStock,
  validateAdjustStock,
  validateRecordStockMovement,
  validateUpdateReorderLevel,
} from "./inventory.validator.js";
import {
  listInventory,
  getProductInventory,
  listStockMovements,
  recordOpeningStock,
  adjustStock,
  recordStockMovement,
  updateReorderLevel,
} from "./inventory.controller.js";

const router: Router = Router();

// All inventory routes are restricted to Admin and Staff
router.use(requireAuth, requireRole("ADMIN", "STAFF"));

router.get("/", validateListInventory, listInventory);
router.get("/movements", validateListStockMovements, listStockMovements);
router.get("/:productId", validateInventoryProductId, getProductInventory);

router.post("/:productId/opening", validateOpeningStock, recordOpeningStock);
router.post("/:productId/adjust", validateAdjustStock, adjustStock);
router.post("/:productId/movements", validateRecordStockMovement, recordStockMovement);
router.patch("/:productId/reorder-level", validateUpdateReorderLevel, updateReorderLevel);

export default router;
