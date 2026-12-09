import { Router } from "express";

import { requireAuth, requireRole } from "../auth/auth.middleware.js";
import {
  validateListCategories,
  validateCategoryId,
  validateCreateCategory,
  validateUpdateCategory,
} from "./category.validator.js";
import {
  listCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
} from "./category.controller.js";

const router: Router = Router();

// Public catalog reads
router.get("/", validateListCategories, listCategories);
router.get("/:id", validateCategoryId, getCategory);

// Admin-only mutations
router.post(
  "/",
  requireAuth,
  requireRole("ADMIN"),
  validateCreateCategory,
  createCategory,
);

router.patch(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  validateUpdateCategory,
  updateCategory,
);

router.delete(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  validateCategoryId,
  deleteCategory,
);

export default router;
