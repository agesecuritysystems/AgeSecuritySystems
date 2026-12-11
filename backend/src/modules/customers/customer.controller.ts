import type { RequestHandler, Response } from "express";

import { getValidatedParams, getValidatedQuery } from "../../common/utils/validate.js";
import { hasAnyRole } from "../auth/auth.middleware.js";
import type { AuthSession } from "../auth/auth.types.js";
import * as customerService from "./customer.service.js";
import type {
  CreateMyCustomerInput,
  UpdateMyCustomerInput,
  CreateCustomerInput,
  UpdateCustomerInput,
  ListCustomersQuery,
  CreateCustomerContactInput,
  UpdateCustomerContactInput,
  CreateAddressInput,
  UpdateAddressInput,
  CustomerActorContext,
} from "./customer.types.js";

const buildActorContext = async (res: Response): Promise<CustomerActorContext> => {
  const session = res.locals.auth as AuthSession;
  const isStaffOrAdmin = await hasAnyRole(session.user.id, ["ADMIN", "STAFF"]);
  return {
    userId: session.user.id,
    isStaffOrAdmin,
  };
};

// ==========================================
// SELF-SERVICE (/me)
// ==========================================

export const getMyCustomerProfile: RequestHandler = async (_req, res) => {
  const session = res.locals.auth as AuthSession;
  const customer = await customerService.getMyCustomerProfile(session.user.id);

  res.status(200).json({
    success: true,
    message: "Customer profile retrieved successfully",
    data: customer,
  });
};

export const createMyCustomerProfile: RequestHandler = async (req, res) => {
  const session = res.locals.auth as AuthSession;
  const body = req.body as CreateMyCustomerInput;
  const customer = await customerService.createMyCustomerProfile(session.user.id, body);

  res.status(201).json({
    success: true,
    message: "Customer profile created successfully",
    data: customer,
  });
};

export const updateMyCustomerProfile: RequestHandler = async (req, res) => {
  const session = res.locals.auth as AuthSession;
  const body = req.body as UpdateMyCustomerInput;
  const customer = await customerService.updateMyCustomerProfile(session.user.id, body);

  res.status(200).json({
    success: true,
    message: "Customer profile updated successfully",
    data: customer,
  });
};

export const listMyContacts: RequestHandler = async (_req, res) => {
  const actor = await buildActorContext(res);
  const customerId = await customerService.getCustomerIdByUserId(actor.userId);
  const contacts = await customerService.listCustomerContacts(customerId, actor);

  res.status(200).json({
    success: true,
    message: "Customer contacts retrieved successfully",
    data: contacts,
  });
};

export const createMyContact: RequestHandler = async (req, res) => {
  const actor = await buildActorContext(res);
  const customerId = await customerService.getCustomerIdByUserId(actor.userId);
  const body = req.body as CreateCustomerContactInput;
  const contact = await customerService.createCustomerContact(customerId, body, actor);

  res.status(201).json({
    success: true,
    message: "Customer contact created successfully",
    data: contact,
  });
};

export const updateMyContact: RequestHandler = async (req, res) => {
  const actor = await buildActorContext(res);
  const customerId = await customerService.getCustomerIdByUserId(actor.userId);
  const { contactId } = getValidatedParams<{ contactId: string }>(res);
  const body = req.body as UpdateCustomerContactInput;
  const contact = await customerService.updateCustomerContact(
    customerId,
    contactId,
    body,
    actor,
  );

  res.status(200).json({
    success: true,
    message: "Customer contact updated successfully",
    data: contact,
  });
};

export const deleteMyContact: RequestHandler = async (_req, res) => {
  const actor = await buildActorContext(res);
  const customerId = await customerService.getCustomerIdByUserId(actor.userId);
  const { contactId } = getValidatedParams<{ contactId: string }>(res);
  await customerService.deleteCustomerContact(customerId, contactId, actor);

  res.status(200).json({
    success: true,
    message: "Customer contact deleted successfully",
  });
};

export const listMyAddresses: RequestHandler = async (_req, res) => {
  const actor = await buildActorContext(res);
  const customerId = await customerService.getCustomerIdByUserId(actor.userId);
  const addresses = await customerService.listCustomerAddresses(customerId, actor);

  res.status(200).json({
    success: true,
    message: "Customer addresses retrieved successfully",
    data: addresses,
  });
};

export const createMyAddress: RequestHandler = async (req, res) => {
  const actor = await buildActorContext(res);
  const customerId = await customerService.getCustomerIdByUserId(actor.userId);
  const body = req.body as CreateAddressInput;
  const address = await customerService.createCustomerAddress(customerId, body, actor);

  res.status(201).json({
    success: true,
    message: "Customer address created successfully",
    data: address,
  });
};

export const updateMyAddress: RequestHandler = async (req, res) => {
  const actor = await buildActorContext(res);
  const customerId = await customerService.getCustomerIdByUserId(actor.userId);
  const { addressId } = getValidatedParams<{ addressId: string }>(res);
  const body = req.body as UpdateAddressInput;
  const address = await customerService.updateCustomerAddress(
    customerId,
    addressId,
    body,
    actor,
  );

  res.status(200).json({
    success: true,
    message: "Customer address updated successfully",
    data: address,
  });
};

export const deleteMyAddress: RequestHandler = async (_req, res) => {
  const actor = await buildActorContext(res);
  const customerId = await customerService.getCustomerIdByUserId(actor.userId);
  const { addressId } = getValidatedParams<{ addressId: string }>(res);
  await customerService.deleteCustomerAddress(customerId, addressId, actor);

  res.status(200).json({
    success: true,
    message: "Customer address deleted successfully",
  });
};

// ==========================================
// CUSTOMERS (STAFF/ADMIN & OWNER)
// ==========================================

export const listCustomers: RequestHandler = async (_req, res) => {
  const query = getValidatedQuery<ListCustomersQuery>(res);
  const result = await customerService.listCustomers(query);

  res.status(200).json({
    success: true,
    message: "Customers retrieved successfully",
    data: result.items,
    pagination: result.pagination,
  });
};

export const getCustomer: RequestHandler = async (_req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  const actor = await buildActorContext(res);
  const customer = await customerService.getCustomerById(id, actor);

  res.status(200).json({
    success: true,
    message: "Customer retrieved successfully",
    data: customer,
  });
};

export const createCustomer: RequestHandler = async (req, res) => {
  const body = req.body as CreateCustomerInput;
  const customer = await customerService.createCustomer(body);

  res.status(201).json({
    success: true,
    message: "Customer created successfully",
    data: customer,
  });
};

export const updateCustomer: RequestHandler = async (req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  const body = req.body as UpdateCustomerInput;
  const actor = await buildActorContext(res);
  const customer = await customerService.updateCustomer(id, body, actor);

  res.status(200).json({
    success: true,
    message: "Customer updated successfully",
    data: customer,
  });
};

export const deleteCustomer: RequestHandler = async (_req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  await customerService.deleteCustomer(id);

  res.status(200).json({
    success: true,
    message: "Customer deleted successfully",
  });
};

// ==========================================
// CONTACTS (NESTED BY :customerId)
// ==========================================

export const listCustomerContacts: RequestHandler = async (_req, res) => {
  const { customerId } = getValidatedParams<{ customerId: string }>(res);
  const actor = await buildActorContext(res);
  const contacts = await customerService.listCustomerContacts(customerId, actor);

  res.status(200).json({
    success: true,
    message: "Customer contacts retrieved successfully",
    data: contacts,
  });
};

export const getCustomerContact: RequestHandler = async (_req, res) => {
  const { customerId, contactId } = getValidatedParams<{
    customerId: string;
    contactId: string;
  }>(res);
  const actor = await buildActorContext(res);
  const contact = await customerService.getCustomerContactById(
    customerId,
    contactId,
    actor,
  );

  res.status(200).json({
    success: true,
    message: "Customer contact retrieved successfully",
    data: contact,
  });
};

export const createCustomerContact: RequestHandler = async (req, res) => {
  const { customerId } = getValidatedParams<{ customerId: string }>(res);
  const body = req.body as CreateCustomerContactInput;
  const actor = await buildActorContext(res);
  const contact = await customerService.createCustomerContact(customerId, body, actor);

  res.status(201).json({
    success: true,
    message: "Customer contact created successfully",
    data: contact,
  });
};

export const updateCustomerContact: RequestHandler = async (req, res) => {
  const { customerId, contactId } = getValidatedParams<{
    customerId: string;
    contactId: string;
  }>(res);
  const body = req.body as UpdateCustomerContactInput;
  const actor = await buildActorContext(res);
  const contact = await customerService.updateCustomerContact(
    customerId,
    contactId,
    body,
    actor,
  );

  res.status(200).json({
    success: true,
    message: "Customer contact updated successfully",
    data: contact,
  });
};

export const deleteCustomerContact: RequestHandler = async (_req, res) => {
  const { customerId, contactId } = getValidatedParams<{
    customerId: string;
    contactId: string;
  }>(res);
  const actor = await buildActorContext(res);
  await customerService.deleteCustomerContact(customerId, contactId, actor);

  res.status(200).json({
    success: true,
    message: "Customer contact deleted successfully",
  });
};

// ==========================================
// ADDRESSES (NESTED BY :customerId)
// ==========================================

export const listCustomerAddresses: RequestHandler = async (_req, res) => {
  const { customerId } = getValidatedParams<{ customerId: string }>(res);
  const actor = await buildActorContext(res);
  const addresses = await customerService.listCustomerAddresses(customerId, actor);

  res.status(200).json({
    success: true,
    message: "Customer addresses retrieved successfully",
    data: addresses,
  });
};

export const getCustomerAddress: RequestHandler = async (_req, res) => {
  const { customerId, addressId } = getValidatedParams<{
    customerId: string;
    addressId: string;
  }>(res);
  const actor = await buildActorContext(res);
  const address = await customerService.getCustomerAddressById(
    customerId,
    addressId,
    actor,
  );

  res.status(200).json({
    success: true,
    message: "Customer address retrieved successfully",
    data: address,
  });
};

export const createCustomerAddress: RequestHandler = async (req, res) => {
  const { customerId } = getValidatedParams<{ customerId: string }>(res);
  const body = req.body as CreateAddressInput;
  const actor = await buildActorContext(res);
  const address = await customerService.createCustomerAddress(customerId, body, actor);

  res.status(201).json({
    success: true,
    message: "Customer address created successfully",
    data: address,
  });
};

export const updateCustomerAddress: RequestHandler = async (req, res) => {
  const { customerId, addressId } = getValidatedParams<{
    customerId: string;
    addressId: string;
  }>(res);
  const body = req.body as UpdateAddressInput;
  const actor = await buildActorContext(res);
  const address = await customerService.updateCustomerAddress(
    customerId,
    addressId,
    body,
    actor,
  );

  res.status(200).json({
    success: true,
    message: "Customer address updated successfully",
    data: address,
  });
};

export const deleteCustomerAddress: RequestHandler = async (_req, res) => {
  const { customerId, addressId } = getValidatedParams<{
    customerId: string;
    addressId: string;
  }>(res);
  const actor = await buildActorContext(res);
  await customerService.deleteCustomerAddress(customerId, addressId, actor);

  res.status(200).json({
    success: true,
    message: "Customer address deleted successfully",
  });
};
