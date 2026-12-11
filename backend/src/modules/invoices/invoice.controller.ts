import type { RequestHandler, Response } from "express";

import { getValidatedParams, getValidatedQuery } from "../../common/utils/validate.js";
import { hasAnyRole } from "../auth/auth.middleware.js";
import type { AuthSession } from "../auth/auth.types.js";
import * as invoiceService from "./invoice.service.js";
import type {
  GenerateInvoiceFromOrderInput,
  CreateInvoiceInput,
  UpdateInvoiceInput,
  UpdateInvoiceStatusInput,
  ListInvoicesQuery,
  ListMyInvoicesQuery,
  InvoiceActorContext,
} from "./invoice.types.js";

const buildActorContext = async (
  res: Response,
): Promise<InvoiceActorContext> => {
  const session = res.locals.auth as AuthSession;
  const [isAdmin, isStaff] = await Promise.all([
    hasAnyRole(session.user.id, ["ADMIN"]),
    hasAnyRole(session.user.id, ["STAFF"]),
  ]);

  return {
    userId: session.user.id,
    isAdmin,
    isStaffOrAdmin: isAdmin || isStaff,
  };
};

export const listMyInvoices: RequestHandler = async (_req, res) => {
  const session = res.locals.auth as AuthSession;
  const query = getValidatedQuery<ListMyInvoicesQuery>(res);
  const result = await invoiceService.listMyInvoices(session.user.id, query);

  res.status(200).json({
    success: true,
    message: "Invoices retrieved successfully",
    data: result.items,
    pagination: result.pagination,
  });
};

export const listInvoices: RequestHandler = async (_req, res) => {
  const query = getValidatedQuery<ListInvoicesQuery>(res);
  const result = await invoiceService.listInvoices(query);

  res.status(200).json({
    success: true,
    message: "Invoices retrieved successfully",
    data: result.items,
    pagination: result.pagination,
  });
};

export const getInvoice: RequestHandler = async (_req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  const actor = await buildActorContext(res);
  const invoice = await invoiceService.getInvoiceById(id, actor);

  res.status(200).json({
    success: true,
    message: "Invoice retrieved successfully",
    data: invoice,
  });
};

export const generateInvoiceFromOrder: RequestHandler = async (req, res) => {
  const { orderId } = getValidatedParams<{ orderId: string }>(res);
  const body = req.body as GenerateInvoiceFromOrderInput;
  const invoice = await invoiceService.generateInvoiceFromOrder(orderId, body);

  res.status(201).json({
    success: true,
    message: "Invoice generated from order successfully",
    data: invoice,
  });
};

export const createInvoice: RequestHandler = async (req, res) => {
  const body = req.body as CreateInvoiceInput;
  const invoice = await invoiceService.createInvoice(body);

  res.status(201).json({
    success: true,
    message: "Invoice created successfully",
    data: invoice,
  });
};

export const updateInvoice: RequestHandler = async (req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  const body = req.body as UpdateInvoiceInput;
  const invoice = await invoiceService.updateInvoice(id, body);

  res.status(200).json({
    success: true,
    message: "Invoice updated successfully",
    data: invoice,
  });
};

export const updateInvoiceStatus: RequestHandler = async (req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  const body = req.body as UpdateInvoiceStatusInput;
  const actor = await buildActorContext(res);
  const invoice = await invoiceService.updateInvoiceStatus(id, body, actor);

  res.status(200).json({
    success: true,
    message: "Invoice status updated successfully",
    data: invoice,
  });
};

export const deleteInvoice: RequestHandler = async (_req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  await invoiceService.deleteInvoice(id);

  res.status(200).json({
    success: true,
    message: "Invoice deleted successfully",
  });
};
