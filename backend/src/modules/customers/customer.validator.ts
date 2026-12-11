import type { RequestHandler } from "express";

import { idParamSchema, validateRequest } from "../../common/utils/validate.js";
import {
  createMyCustomerSchema,
  updateMyCustomerSchema,
  createCustomerSchema,
  updateCustomerSchema,
  listCustomersQuerySchema,
  createCustomerContactSchema,
  updateCustomerContactSchema,
  createAddressSchema,
  updateAddressSchema,
  customerIdParamSchema,
  contactIdParamSchema,
  customerContactParamsSchema,
  addressIdParamSchema,
  customerAddressParamsSchema,
} from "./customer.schema.js";

export const validateListCustomers: RequestHandler = validateRequest({
  query: listCustomersQuerySchema,
});

export const validateCustomerId: RequestHandler = validateRequest({
  params: idParamSchema,
});

export const validateCustomerNestedId: RequestHandler = validateRequest({
  params: customerIdParamSchema,
});

export const validateCreateMyCustomer: RequestHandler = validateRequest({
  body: createMyCustomerSchema,
});

export const validateUpdateMyCustomer: RequestHandler = validateRequest({
  body: updateMyCustomerSchema,
});

export const validateCreateCustomer: RequestHandler = validateRequest({
  body: createCustomerSchema,
});

export const validateUpdateCustomer: RequestHandler = validateRequest({
  params: idParamSchema,
  body: updateCustomerSchema,
});

// Contacts
export const validateCreateMyContact: RequestHandler = validateRequest({
  body: createCustomerContactSchema,
});

export const validateUpdateMyContact: RequestHandler = validateRequest({
  params: contactIdParamSchema,
  body: updateCustomerContactSchema,
});

export const validateDeleteMyContact: RequestHandler = validateRequest({
  params: contactIdParamSchema,
});

export const validateCreateCustomerContact: RequestHandler = validateRequest({
  params: customerIdParamSchema,
  body: createCustomerContactSchema,
});

export const validateCustomerContactParams: RequestHandler = validateRequest({
  params: customerContactParamsSchema,
});

export const validateUpdateCustomerContact: RequestHandler = validateRequest({
  params: customerContactParamsSchema,
  body: updateCustomerContactSchema,
});

// Addresses
export const validateCreateMyAddress: RequestHandler = validateRequest({
  body: createAddressSchema,
});

export const validateUpdateMyAddress: RequestHandler = validateRequest({
  params: addressIdParamSchema,
  body: updateAddressSchema,
});

export const validateDeleteMyAddress: RequestHandler = validateRequest({
  params: addressIdParamSchema,
});

export const validateCreateCustomerAddress: RequestHandler = validateRequest({
  params: customerIdParamSchema,
  body: createAddressSchema,
});

export const validateCustomerAddressParams: RequestHandler = validateRequest({
  params: customerAddressParamsSchema,
});

export const validateUpdateCustomerAddress: RequestHandler = validateRequest({
  params: customerAddressParamsSchema,
  body: updateAddressSchema,
});
