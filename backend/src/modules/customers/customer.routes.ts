import { Router } from "express";

import { requireAuth, requireRole } from "../auth/auth.middleware.js";
import {
  validateListCustomers,
  validateCustomerId,
  validateCustomerNestedId,
  validateCreateMyCustomer,
  validateUpdateMyCustomer,
  validateCreateCustomer,
  validateUpdateCustomer,
  validateCreateMyContact,
  validateUpdateMyContact,
  validateDeleteMyContact,
  validateCreateCustomerContact,
  validateCustomerContactParams,
  validateUpdateCustomerContact,
  validateCreateMyAddress,
  validateUpdateMyAddress,
  validateDeleteMyAddress,
  validateCreateCustomerAddress,
  validateCustomerAddressParams,
  validateUpdateCustomerAddress,
} from "./customer.validator.js";
import {
  getMyCustomerProfile,
  createMyCustomerProfile,
  updateMyCustomerProfile,
  listMyContacts,
  createMyContact,
  updateMyContact,
  deleteMyContact,
  listMyAddresses,
  createMyAddress,
  updateMyAddress,
  deleteMyAddress,
  listCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  listCustomerContacts,
  getCustomerContact,
  createCustomerContact,
  updateCustomerContact,
  deleteCustomerContact,
  listCustomerAddresses,
  getCustomerAddress,
  createCustomerAddress,
  updateCustomerAddress,
  deleteCustomerAddress,
} from "./customer.controller.js";

const router: Router = Router();

// Self-service routes for the logged-in user's own customer profile
router.get("/me", requireAuth, getMyCustomerProfile);
router.post("/me", requireAuth, validateCreateMyCustomer, createMyCustomerProfile);
router.patch("/me", requireAuth, validateUpdateMyCustomer, updateMyCustomerProfile);

router.get("/me/contacts", requireAuth, listMyContacts);
router.post("/me/contacts", requireAuth, validateCreateMyContact, createMyContact);
router.patch(
  "/me/contacts/:contactId",
  requireAuth,
  validateUpdateMyContact,
  updateMyContact,
);
router.delete(
  "/me/contacts/:contactId",
  requireAuth,
  validateDeleteMyContact,
  deleteMyContact,
);

router.get("/me/addresses", requireAuth, listMyAddresses);
router.post("/me/addresses", requireAuth, validateCreateMyAddress, createMyAddress);
router.patch(
  "/me/addresses/:addressId",
  requireAuth,
  validateUpdateMyAddress,
  updateMyAddress,
);
router.delete(
  "/me/addresses/:addressId",
  requireAuth,
  validateDeleteMyAddress,
  deleteMyAddress,
);

// Staff & Admin customer management
router.get(
  "/",
  requireAuth,
  requireRole("ADMIN", "STAFF"),
  validateListCustomers,
  listCustomers,
);

router.post(
  "/",
  requireAuth,
  requireRole("ADMIN", "STAFF"),
  validateCreateCustomer,
  createCustomer,
);

// Customer record access (Staff/Admin or owning user)
router.get("/:id", requireAuth, validateCustomerId, getCustomer);
router.patch("/:id", requireAuth, validateUpdateCustomer, updateCustomer);

// Admin-only customer deletion
router.delete(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  validateCustomerId,
  deleteCustomer,
);

// Nested contacts (Staff/Admin or owning user)
router.get(
  "/:customerId/contacts",
  requireAuth,
  validateCustomerNestedId,
  listCustomerContacts,
);
router.post(
  "/:customerId/contacts",
  requireAuth,
  validateCreateCustomerContact,
  createCustomerContact,
);
router.get(
  "/:customerId/contacts/:contactId",
  requireAuth,
  validateCustomerContactParams,
  getCustomerContact,
);
router.patch(
  "/:customerId/contacts/:contactId",
  requireAuth,
  validateUpdateCustomerContact,
  updateCustomerContact,
);
router.delete(
  "/:customerId/contacts/:contactId",
  requireAuth,
  validateCustomerContactParams,
  deleteCustomerContact,
);

// Nested addresses (Staff/Admin or owning user)
router.get(
  "/:customerId/addresses",
  requireAuth,
  validateCustomerNestedId,
  listCustomerAddresses,
);
router.post(
  "/:customerId/addresses",
  requireAuth,
  validateCreateCustomerAddress,
  createCustomerAddress,
);
router.get(
  "/:customerId/addresses/:addressId",
  requireAuth,
  validateCustomerAddressParams,
  getCustomerAddress,
);
router.patch(
  "/:customerId/addresses/:addressId",
  requireAuth,
  validateUpdateCustomerAddress,
  updateCustomerAddress,
);
router.delete(
  "/:customerId/addresses/:addressId",
  requireAuth,
  validateCustomerAddressParams,
  deleteCustomerAddress,
);

export default router;
