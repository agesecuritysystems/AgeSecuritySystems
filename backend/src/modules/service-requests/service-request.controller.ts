import type { RequestHandler, Response } from "express";

import { getValidatedParams, getValidatedQuery } from "../../common/utils/validate.js";
import { hasAnyRole } from "../auth/auth.middleware.js";
import type { AuthSession } from "../auth/auth.types.js";
import * as serviceRequestService from "./service-request.service.js";
import type {
  CreateMyServiceRequestInput,
  CreateServiceRequestInput,
  UpdateServiceRequestInput,
  UpdateServiceRequestStatusInput,
  AssignServiceRequestInput,
  ListServiceRequestsQuery,
  ListMyServiceRequestsQuery,
  ServiceRequestActorContext,
} from "./service-request.types.js";

const buildActorContext = async (
  res: Response,
): Promise<ServiceRequestActorContext> => {
  const session = res.locals.auth as AuthSession;
  const isStaffOrAdmin = await hasAnyRole(session.user.id, ["ADMIN", "STAFF"]);
  return {
    userId: session.user.id,
    isStaffOrAdmin,
  };
};

export const listMyServiceRequests: RequestHandler = async (_req, res) => {
  const session = res.locals.auth as AuthSession;
  const query = getValidatedQuery<ListMyServiceRequestsQuery>(res);
  const result = await serviceRequestService.listMyServiceRequests(
    session.user.id,
    query,
  );

  res.status(200).json({
    success: true,
    message: "Service requests retrieved successfully",
    data: result.items,
    pagination: result.pagination,
  });
};

export const createMyServiceRequest: RequestHandler = async (req, res) => {
  const session = res.locals.auth as AuthSession;
  const body = req.body as CreateMyServiceRequestInput;
  const sr = await serviceRequestService.createMyServiceRequest(
    session.user.id,
    body,
  );

  res.status(201).json({
    success: true,
    message: "Service request submitted successfully",
    data: sr,
  });
};

export const listServiceRequests: RequestHandler = async (_req, res) => {
  const query = getValidatedQuery<ListServiceRequestsQuery>(res);
  const result = await serviceRequestService.listServiceRequests(query);

  res.status(200).json({
    success: true,
    message: "Service requests retrieved successfully",
    data: result.items,
    pagination: result.pagination,
  });
};

export const getServiceRequest: RequestHandler = async (_req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  const actor = await buildActorContext(res);
  const sr = await serviceRequestService.getServiceRequestById(id, actor);

  res.status(200).json({
    success: true,
    message: "Service request retrieved successfully",
    data: sr,
  });
};

export const createServiceRequest: RequestHandler = async (req, res) => {
  const session = res.locals.auth as AuthSession;
  const body = req.body as CreateServiceRequestInput;
  const sr = await serviceRequestService.createServiceRequest(
    body,
    session.user.id,
  );

  res.status(201).json({
    success: true,
    message: "Service request created successfully",
    data: sr,
  });
};

export const updateServiceRequest: RequestHandler = async (req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  const body = req.body as UpdateServiceRequestInput;
  const actor = await buildActorContext(res);
  const sr = await serviceRequestService.updateServiceRequest(id, body, actor);

  res.status(200).json({
    success: true,
    message: "Service request updated successfully",
    data: sr,
  });
};

export const assignServiceRequest: RequestHandler = async (req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  const body = req.body as AssignServiceRequestInput;
  const sr = await serviceRequestService.assignServiceRequest(id, body);

  res.status(200).json({
    success: true,
    message: "Service request assignment updated successfully",
    data: sr,
  });
};

export const updateServiceRequestStatus: RequestHandler = async (req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  const body = req.body as UpdateServiceRequestStatusInput;
  const actor = await buildActorContext(res);
  const sr = await serviceRequestService.updateServiceRequestStatus(
    id,
    body,
    actor,
  );

  res.status(200).json({
    success: true,
    message: "Service request status updated successfully",
    data: sr,
  });
};

export const deleteServiceRequest: RequestHandler = async (_req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  await serviceRequestService.deleteServiceRequest(id);

  res.status(200).json({
    success: true,
    message: "Service request deleted successfully",
  });
};
