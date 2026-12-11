import type { RequestHandler } from "express";

import { idParamSchema, validateRequest } from "../../common/utils/validate.js";
import {
  applyDealerSchema,
  createDealerSchema,
  updateDealerSchema,
  listDealersQuerySchema,
} from "./dealer.schema.js";

export const validateListDealers: RequestHandler = validateRequest({
  query: listDealersQuerySchema,
});

export const validateDealerId: RequestHandler = validateRequest({
  params: idParamSchema,
});

export const validateApplyDealer: RequestHandler = validateRequest({
  body: applyDealerSchema,
});

export const validateCreateDealer: RequestHandler = validateRequest({
  body: createDealerSchema,
});

export const validateUpdateDealer: RequestHandler = validateRequest({
  params: idParamSchema,
  body: updateDealerSchema,
});
