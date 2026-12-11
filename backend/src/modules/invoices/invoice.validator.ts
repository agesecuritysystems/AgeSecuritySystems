import type { RequestHandler } from "express";

import { idParamSchema, validateRequest } from "../../common/utils/validate.js";
import {
  generateInvoiceFromOrderSchema,
  createInvoiceSchema,
  updateInvoiceSchema,
  updateInvoiceStatusSchema,
  listInvoicesQuerySchema,
  listMyInvoicesQuerySchema,
  orderIdParamSchema,
} from "./invoice.schema.js";

export const validateListInvoices: RequestHandler = validateRequest({
  query: listInvoicesQuerySchema,
});

export const validateListMyInvoices: RequestHandler = validateRequest({
  query: listMyInvoicesQuerySchema,
});

export const validateInvoiceId: RequestHandler = validateRequest({
  params: idParamSchema,
});

export const validateGenerateInvoiceFromOrder: RequestHandler = validateRequest({
  params: orderIdParamSchema,
  body: generateInvoiceFromOrderSchema,
});

export const validateCreateInvoice: RequestHandler = validateRequest({
  body: createInvoiceSchema,
});

export const validateUpdateInvoice: RequestHandler = validateRequest({
  params: idParamSchema,
  body: updateInvoiceSchema,
});

export const validateUpdateInvoiceStatus: RequestHandler = validateRequest({
  params: idParamSchema,
  body: updateInvoiceStatusSchema,
});
