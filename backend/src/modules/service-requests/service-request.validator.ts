import type { RequestHandler } from "express";

import { idParamSchema, validateRequest } from "../../common/utils/validate.js";
import {
  createMyServiceRequestSchema,
  createServiceRequestSchema,
  updateServiceRequestSchema,
  updateServiceRequestStatusSchema,
  assignServiceRequestSchema,
  listServiceRequestsQuerySchema,
  listMyServiceRequestsQuerySchema,
} from "./service-request.schema.js";

export const validateListServiceRequests: RequestHandler = validateRequest({
  query: listServiceRequestsQuerySchema,
});

export const validateListMyServiceRequests: RequestHandler = validateRequest({
  query: listMyServiceRequestsQuerySchema,
});

export const validateServiceRequestId: RequestHandler = validateRequest({
  params: idParamSchema,
});

export const validateCreateMyServiceRequest: RequestHandler = validateRequest({
  body: createMyServiceRequestSchema,
});

export const validateCreateServiceRequest: RequestHandler = validateRequest({
  body: createServiceRequestSchema,
});

export const validateUpdateServiceRequest: RequestHandler = validateRequest({
  params: idParamSchema,
  body: updateServiceRequestSchema,
});

export const validateUpdateServiceRequestStatus: RequestHandler = validateRequest({
  params: idParamSchema,
  body: updateServiceRequestStatusSchema,
});

export const validateAssignServiceRequest: RequestHandler = validateRequest({
  params: idParamSchema,
  body: assignServiceRequestSchema,
});
