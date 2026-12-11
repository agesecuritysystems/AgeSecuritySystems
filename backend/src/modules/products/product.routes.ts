import { Router } from "express";

import { optionalAuth, requireAuth, requireRole } from "../auth/auth.middleware.js";
import {
  validateListProducts,
  validateProductId,
  validateProductSku,
  validateCreateProduct,
  validateUpdateProduct,
  validateProductNestedId,
  validateCreateProductImage,
  validateProductImageParams,
  validateUpdateProductImage,
  validateReorderProductImages,
} from "./product.validator.js";
import {
  listProducts,
  getProduct,
  getProductBySku,
  createProduct,
  updateProduct,
  deleteProduct,
  listProductImages,
  addProductImage,
  updateProductImage,
  reorderProductImages,
  deleteProductImage,
} from "./product.controller.js";

const router: Router = Router();

// Public / role-aware catalog reads
router.get("/", optionalAuth, validateListProducts, listProducts);
router.get("/sku/:sku", optionalAuth, validateProductSku, getProductBySku);
router.get("/:id", optionalAuth, validateProductId, getProduct);

// Admin-only product mutations
router.post(
  "/",
  requireAuth,
  requireRole("ADMIN"),
  validateCreateProduct,
  createProduct,
);

router.patch(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  validateUpdateProduct,
  updateProduct,
);

router.delete(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  validateProductId,
  deleteProduct,
);

// Product images
router.get(
  "/:productId/images",
  optionalAuth,
  validateProductNestedId,
  listProductImages,
);

router.post(
  "/:productId/images",
  requireAuth,
  requireRole("ADMIN"),
  validateCreateProductImage,
  addProductImage,
);

router.patch(
  "/:productId/images/reorder",
  requireAuth,
  requireRole("ADMIN"),
  validateReorderProductImages,
  reorderProductImages,
);

router.patch(
  "/:productId/images/:imageId",
  requireAuth,
  requireRole("ADMIN"),
  validateUpdateProductImage,
  updateProductImage,
);

router.delete(
  "/:productId/images/:imageId",
  requireAuth,
  requireRole("ADMIN"),
  validateProductImageParams,
  deleteProductImage,
);

export default router;
