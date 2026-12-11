import type { RequestHandler, Response } from "express";

import { getValidatedParams, getValidatedQuery } from "../../common/utils/validate.js";
import { hasAnyRole } from "../auth/auth.middleware.js";
import type { AuthSession } from "../auth/auth.types.js";
import * as paymentService from "./payment.service.js";
import type {
  CreatePaymentInput,
  UpdatePaymentInput,
  UpdatePaymentStatusInput,
  AddPaymentAllocationsInput,
  ListPaymentsQuery,
  ListMyPaymentsQuery,
  ListOutstandingQuery,
  PaymentActorContext,
} from "./payment.types.js";

const buildActorContext = async (res: Response): Promise<PaymentActorContext> => {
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

export const listMyPayments: RequestHandler = async (_req, res) => {
  const session = res.locals.auth as AuthSession;
  const query = getValidatedQuery<ListMyPaymentsQuery>(res);
  const result = await paymentService.listMyPayments(session.user.id, query);

  res.status(200).json({
    success: true,
    message: "Payments retrieved successfully",
    data: result.items,
    pagination: result.pagination,
  });
};

export const getMyOutstandingSummary: RequestHandler = async (_req, res) => {
  const session = res.locals.auth as AuthSession;
  const summary = await paymentService.getMyOutstandingSummary(session.user.id);

  res.status(200).json({
    success: true,
    message: "Outstanding balance retrieved successfully",
    data: summary,
  });
};

export const listOutstandingCustomers: RequestHandler = async (_req, res) => {
  const query = getValidatedQuery<ListOutstandingQuery>(res);
  const result = await paymentService.listOutstandingCustomers(query);

  res.status(200).json({
    success: true,
    message: "Outstanding balances retrieved successfully",
    data: result.items,
    pagination: result.pagination,
  });
};

export const getCustomerOutstandingSummary: RequestHandler = async (_req, res) => {
  const { customerId } = getValidatedParams<{ customerId: string }>(res);
  const actor = await buildActorContext(res);
  const summary = await paymentService.getCustomerOutstandingSummary(
    customerId,
    actor,
  );

  res.status(200).json({
    success: true,
    message: "Customer outstanding summary retrieved successfully",
    data: summary,
  });
};

export const listPayments: RequestHandler = async (_req, res) => {
  const query = getValidatedQuery<ListPaymentsQuery>(res);
  const result = await paymentService.listPayments(query);

  res.status(200).json({
    success: true,
    message: "Payments retrieved successfully",
    data: result.items,
    pagination: result.pagination,
  });
};

export const getPayment: RequestHandler = async (_req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  const actor = await buildActorContext(res);
  const payment = await paymentService.getPaymentById(id, actor);

  res.status(200).json({
    success: true,
    message: "Payment retrieved successfully",
    data: payment,
  });
};

export const createPayment: RequestHandler = async (req, res) => {
  const session = res.locals.auth as AuthSession;
  const body = req.body as CreatePaymentInput;
  const payment = await paymentService.createPayment(body, session.user.id);

  res.status(201).json({
    success: true,
    message: "Payment recorded successfully",
    data: payment,
  });
};

export const updatePayment: RequestHandler = async (req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  const body = req.body as UpdatePaymentInput;
  const payment = await paymentService.updatePayment(id, body);

  res.status(200).json({
    success: true,
    message: "Payment updated successfully",
    data: payment,
  });
};

export const updatePaymentStatus: RequestHandler = async (req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  const body = req.body as UpdatePaymentStatusInput;
  const actor = await buildActorContext(res);
  const payment = await paymentService.updatePaymentStatus(id, body, actor);

  res.status(200).json({
    success: true,
    message: "Payment status updated successfully",
    data: payment,
  });
};

export const addPaymentAllocations: RequestHandler = async (req, res) => {
  const { paymentId } = getValidatedParams<{ paymentId: string }>(res);
  const body = req.body as AddPaymentAllocationsInput;
  const payment = await paymentService.addPaymentAllocations(paymentId, body);

  res.status(201).json({
    success: true,
    message: "Payment allocated to invoices successfully",
    data: payment,
  });
};

export const removePaymentAllocation: RequestHandler = async (_req, res) => {
  const { paymentId, allocationId } = getValidatedParams<{
    paymentId: string;
    allocationId: string;
  }>(res);
  const payment = await paymentService.removePaymentAllocation(
    paymentId,
    allocationId,
  );

  res.status(200).json({
    success: true,
    message: "Payment allocation removed successfully",
    data: payment,
  });
};

export const deletePayment: RequestHandler = async (_req, res) => {
  const { id } = getValidatedParams<{ id: string }>(res);
  await paymentService.deletePayment(id);

  res.status(200).json({
    success: true,
    message: "Payment deleted successfully",
  });
};
