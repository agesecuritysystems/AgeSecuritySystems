import { Router } from "express";

import { requireAuth, requireRole } from "../auth/auth.middleware.js";
import {
  validateListBrands,
  validateBrandId,
  validateCreateBrand,
  validateUpdateBrand,
} from "./brand.validator.js";
import {
  listBrands,
  getBrand,
  createBrand,
  updateBrand,
  deleteBrand,
} from "./brand.controller.js";

const router: Router = Router();

// Public catalog reads
router.get("/", validateListBrands, listBrands);
router.get("/:id", validateBrandId, getBrand);

// Admin-only mutations
router.post(
  "/",
  requireAuth,
  requireRole("ADMIN"),
  validateCreateBrand,
  createBrand,
);

router.patch(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  validateUpdateBrand,
  updateBrand,
);

router.delete(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  validateBrandId,
  deleteBrand,
);

export default router;
