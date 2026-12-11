import type { RequestHandler, Response } from "express";

import { getValidatedParams, getValidatedQuery } from "../../common/utils/validate.js";
import { hasAnyRole } from "../auth/auth.middleware.js";
import type { AuthSession } from "../auth/auth.types.js";
import * as dealerService from "./dealer.service.js";
import type {
  ApplyDealerInput,
  CreateDealerInput,
  UpdateDealerInput,
  ListDealersQuery,
  DealerActorContext,
} from "./dealer.types.js";

const buildActorContext = async (res: Response): Promise<DealerActorContext> => {
  const session = res.locals.auth as AuthSession;
  const isStaffOrAdmin = await hasAnyRole(session.user.id, ["ADMIN", "STAFF"]);
  return {
    userId: session.user.id,
    isStaffOrAdmin,
  };
};

export const getMyDealerProfile: RequestHandler = async (_req, res) => {
  const session = res.locals.auth as AuthSession;
  const dealer = await dealerService.getMyDealerProfile(session.user.id);

  res.status(200).json({
    success: true,
    message: "Dealer profile retrieved successfully",
    data: dealer,
  });
};

export const applyForDealer: RequestHandler = async (req, res) => {
  const session = res.locals.auth as AuthSession;
  const body = req.body as ApplyDealerInput;
  const dealer = await dealerService.applyForDealer(session.user.id, body);

  res.status(201).json({
    success: true,
    message: "Dealer application submitted successfully",
    data: dealer,
  });
};

export const listDealers: RequestHandler = async (_req, res) => {
  const query = getValidatedQuery<ListDealersQuery>(res);
  const result = await dealerService.listDealers(query);

  res.status(200).json({
    success: true,
    message: "Dealers retrieved successfully",
    data: result.items,
    pagination: result.pagination,
  });
};

export const getDealer: RequestHandler = async (_req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  const actor = await buildActorContext(res);
  const dealer = await dealerService.getDealerById(id, actor);

  res.status(200).json({
    success: true,
    message: "Dealer retrieved successfully",
    data: dealer,
  });
};

export const createDealer: RequestHandler = async (req, res) => {
  const body = req.body as CreateDealerInput;
  const dealer = await dealerService.createDealer(body);

  res.status(201).json({
    success: true,
    message: "Dealer created successfully",
    data: dealer,
  });
};

export const updateDealer: RequestHandler = async (req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  const body = req.body as UpdateDealerInput;
  const dealer = await dealerService.updateDealer(id, body);

  res.status(200).json({
    success: true,
    message: "Dealer updated successfully",
    data: dealer,
  });
};

export const deleteDealer: RequestHandler = async (_req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  await dealerService.deleteDealer(id);

  res.status(200).json({
    success: true,
    message: "Dealer deleted successfully",
  });
};
