import type { RequestHandler } from "express";

import { idParamSchema, validateRequest } from "../../common/utils/validate.js";
import {
  createPaymentSchema,
  updatePaymentSchema,
  updatePaymentStatusSchema,
  addPaymentAllocationsSchema,
  listPaymentsQuerySchema,
  listMyPaymentsQuerySchema,
  listOutstandingQuerySchema,
  customerIdParamSchema,
  paymentIdParamSchema,
  paymentAllocationParamsSchema,
} from "./payment.schema.js";

export const validateListPayments: RequestHandler = validateRequest({
  query: listPaymentsQuerySchema,
});

export const validateListMyPayments: RequestHandler = validateRequest({
  query: listMyPaymentsQuerySchema,
});

export const validateListOutstanding: RequestHandler = validateRequest({
  query: listOutstandingQuerySchema,
});

export const validateCustomerOutstandingParam: RequestHandler = validateRequest({
  params: customerIdParamSchema,
});

export const validatePaymentId: RequestHandler = validateRequest({
  params: idParamSchema,
});

export const validateCreatePayment: RequestHandler = validateRequest({
  body: createPaymentSchema,
});

export const validateUpdatePayment: RequestHandler = validateRequest({
  params: idParamSchema,
  body: updatePaymentSchema,
});

export const validateUpdatePaymentStatus: RequestHandler = validateRequest({
  params: idParamSchema,
  body: updatePaymentStatusSchema,
});

export const validateAddPaymentAllocations: RequestHandler = validateRequest({
  params: paymentIdParamSchema,
  body: addPaymentAllocationsSchema,
});

export const validatePaymentAllocationParams: RequestHandler = validateRequest({
  params: paymentAllocationParamsSchema,
});
