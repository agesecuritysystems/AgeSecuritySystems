import { prisma } from "../../common/config/db/prisma.js";
import AppError from "../../common/utils/api-error.js";
import { buildPaginationMeta } from "../../common/utils/pagination.js";
import { formatNextSequenceNumber } from "../../common/utils/document-number.js";
import { Prisma, type ServiceRequestStatus } from "../../../generated/prisma/client";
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

const serviceRequestSelect = {
  id: true,
  requestNumber: true,
  customerId: true,
  addressId: true,
  type: true,
  priority: true,
  status: true,
  title: true,
  description: true,
  scheduledAt: true,
  completedAt: true,
  createdById: true,
  assignedToId: true,
  createdAt: true,
  updatedAt: true,
  customer: {
    select: {
      id: true,
      type: true,
      name: true,
      phone: true,
      email: true,
      userId: true,
    },
  },
  address: {
    select: {
      id: true,
      type: true,
      label: true,
      line1: true,
      line2: true,
      landmark: true,
      city: true,
      state: true,
      postalCode: true,
      country: true,
    },
  },
  createdBy: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
  assignedTo: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
} satisfies Prisma.ServiceRequestSelect;

const VALID_STATUS_TRANSITIONS: Record<
  ServiceRequestStatus,
  ServiceRequestStatus[]
> = {
  OPEN: [
    "ACKNOWLEDGED",
    "SCHEDULED",
    "IN_PROGRESS",
    "WAITING_FOR_PARTS",
    "COMPLETED",
    "CANCELLED",
  ],
  ACKNOWLEDGED: [
    "SCHEDULED",
    "IN_PROGRESS",
    "WAITING_FOR_PARTS",
    "COMPLETED",
    "CANCELLED",
  ],
  SCHEDULED: ["IN_PROGRESS", "WAITING_FOR_PARTS", "COMPLETED", "CANCELLED"],
  IN_PROGRESS: ["WAITING_FOR_PARTS", "COMPLETED", "CANCELLED"],
  WAITING_FOR_PARTS: ["SCHEDULED", "IN_PROGRESS", "COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

const isRequestNumberUniqueConflict = (err: unknown): boolean => {
  if (!(err instanceof Prisma.PrismaClientKnownRequestError) || err.code !== "P2002") {
    return false;
  }
  const target = Array.isArray(err.meta?.target) ? err.meta.target : [];
  return target.includes("requestNumber");
};

const generateNextRequestNumber = async (
  tx: Prisma.TransactionClient,
): Promise<string> => {
  const yearPrefix = `SRV-${new Date().getFullYear()}-`;
  const latest = await tx.serviceRequest.findFirst({
    where: {
      requestNumber: { startsWith: yearPrefix },
    },
    orderBy: { requestNumber: "desc" },
    select: { requestNumber: true },
  });

  return formatNextSequenceNumber("SRV", latest?.requestNumber);
};

const ensureAddressBelongsToCustomer = async (
  tx: Prisma.TransactionClient,
  addressId: string | null | undefined,
  customerId: string,
) => {
  if (!addressId) {
    return;
  }

  const address = await tx.address.findFirst({
    where: { id: addressId, customerId },
    select: { id: true },
  });

  if (!address) {
    throw new AppError(
      400,
      "Address not found or does not belong to this customer",
    );
  }
};

const ensureValidTechnician = async (
  tx: Prisma.TransactionClient,
  assignedToId: string | null | undefined,
) => {
  if (!assignedToId) {
    return;
  }

  const user = await tx.user.findUnique({
    where: { id: assignedToId },
    select: {
      id: true,
      roleAssignments: {
        where: { role: { in: ["ADMIN", "STAFF"] } },
        select: { id: true },
      },
    },
  });

  if (!user) {
    throw new AppError(404, "Assigned user not found");
  }

  if (user.roleAssignments.length === 0) {
    throw new AppError(
      400,
      "Service requests can only be assigned to STAFF or ADMIN users",
    );
  }
};

const authorizeServiceRequestAccess = async (
  id: string,
  actor: ServiceRequestActorContext,
) => {
  const sr = await prisma.serviceRequest.findUnique({
    where: { id },
    select: {
      id: true,
      customerId: true,
      status: true,
      customer: {
        select: { userId: true },
      },
    },
  });

  if (!sr) {
    throw new AppError(404, "Service request not found");
  }

  if (!actor.isStaffOrAdmin && sr.customer.userId !== actor.userId) {
    throw new AppError(
      403,
      "You do not have permission to access this service request",
    );
  }

  return sr;
};

interface CreateServiceRequestInternalParams {
  customerId: string;
  addressId?: string | null | undefined;
  requestNumber?: string | undefined;
  type: CreateServiceRequestInput["type"];
  priority: CreateServiceRequestInput["priority"];
  status: "OPEN" | "ACKNOWLEDGED" | "SCHEDULED";
  title: string;
  description?: string | null | undefined;
  scheduledAt?: Date | null | undefined;
  createdById: string;
  assignedToId?: string | null | undefined;
}

const createServiceRequestInternal = async (
  params: CreateServiceRequestInternalParams,
) => {
  const maxAttempts = params.requestNumber ? 1 : 5;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      return await prisma.$transaction(async (tx) => {
        const customer = await tx.customer.findUnique({
          where: { id: params.customerId },
          select: { id: true },
        });

        if (!customer) {
          throw new AppError(404, "Customer not found");
        }

        await Promise.all([
          ensureAddressBelongsToCustomer(tx, params.addressId, params.customerId),
          ensureValidTechnician(tx, params.assignedToId),
        ]);

        if (params.requestNumber) {
          const existing = await tx.serviceRequest.findUnique({
            where: { requestNumber: params.requestNumber },
            select: { id: true },
          });
          if (existing) {
            throw new AppError(
              409,
              "A service request with this requestNumber already exists",
            );
          }
        }

        const requestNumber =
          params.requestNumber ?? (await generateNextRequestNumber(tx));

        return tx.serviceRequest.create({
          data: {
            requestNumber,
            customerId: params.customerId,
            type: params.type,
            priority: params.priority,
            status: params.status,
            title: params.title,
            createdById: params.createdById,
            ...(params.addressId !== undefined && { addressId: params.addressId }),
            ...(params.description !== undefined && {
              description: params.description,
            }),
            ...(params.scheduledAt !== undefined && {
              scheduledAt: params.scheduledAt,
            }),
            ...(params.assignedToId !== undefined && {
              assignedToId: params.assignedToId,
            }),
          },
          select: serviceRequestSelect,
        });
      });
    } catch (err) {
      if (
        !params.requestNumber &&
        isRequestNumberUniqueConflict(err) &&
        attempt < maxAttempts - 1
      ) {
        continue;
      }
      throw err;
    }
  }

  throw new AppError(
    409,
    "Unable to generate a unique service request number, please retry",
  );
};

// ==========================================
// SELF-SERVICE (/me)
// ==========================================

export const listMyServiceRequests = async (
  userId: string,
  query: ListMyServiceRequestsQuery,
) => {
  const customer = await prisma.customer.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!customer) {
    throw new AppError(404, "Customer profile not found for this account");
  }

  const { page, limit, status, type, priority, sortOrder } = query;
  const skip = (page - 1) * limit;

  const where: Prisma.ServiceRequestWhereInput = {
    customerId: customer.id,
    ...(status !== undefined && { status }),
    ...(type !== undefined && { type }),
    ...(priority !== undefined && { priority }),
  };

  const [items, total] = await Promise.all([
    prisma.serviceRequest.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: sortOrder },
      select: serviceRequestSelect,
    }),
    prisma.serviceRequest.count({ where }),
  ]);

  return {
    items,
    pagination: buildPaginationMeta(page, limit, total),
  };
};

export const createMyServiceRequest = async (
  userId: string,
  data: CreateMyServiceRequestInput,
) => {
  const customer = await prisma.customer.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!customer) {
    throw new AppError(
      404,
      "Customer profile not found. Please create your customer profile before raising a service request.",
    );
  }

  return createServiceRequestInternal({
    customerId: customer.id,
    addressId: data.addressId,
    type: data.type,
    priority: data.priority,
    status: "OPEN",
    title: data.title,
    description: data.description,
    scheduledAt: data.scheduledAt,
    createdById: userId,
  });
};

// ==========================================
// SERVICE REQUESTS CRUD
// ==========================================

export const listServiceRequests = async (query: ListServiceRequestsQuery) => {
  const {
    page,
    limit,
    status,
    type,
    priority,
    customerId,
    assignedToId,
    unassigned,
    search,
    fromDate,
    toDate,
    sortBy,
    sortOrder,
  } = query;

  const skip = (page - 1) * limit;

  const where: Prisma.ServiceRequestWhereInput = {
    ...(status !== undefined && { status }),
    ...(type !== undefined && { type }),
    ...(priority !== undefined && { priority }),
    ...(customerId !== undefined && { customerId }),
    ...(assignedToId !== undefined && { assignedToId }),
    ...(unassigned === "true" && { assignedToId: null }),
    ...(unassigned === "false" && { assignedToId: { not: null } }),
    ...((fromDate !== undefined || toDate !== undefined) && {
      createdAt: {
        ...(fromDate !== undefined && { gte: fromDate }),
        ...(toDate !== undefined && { lte: toDate }),
      },
    }),
    ...(search !== undefined &&
      search.length > 0 && {
        OR: [
          { requestNumber: { contains: search, mode: "insensitive" } },
          { title: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
          { customer: { name: { contains: search, mode: "insensitive" } } },
          { customer: { phone: { contains: search, mode: "insensitive" } } },
        ],
      }),
  };

  const [items, total] = await Promise.all([
    prisma.serviceRequest.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      select: serviceRequestSelect,
    }),
    prisma.serviceRequest.count({ where }),
  ]);

  return {
    items,
    pagination: buildPaginationMeta(page, limit, total),
  };
};

export const getServiceRequestById = async (
  id: string,
  actor: ServiceRequestActorContext,
) => {
  await authorizeServiceRequestAccess(id, actor);

  const sr = await prisma.serviceRequest.findUnique({
    where: { id },
    select: serviceRequestSelect,
  });

  if (!sr) {
    throw new AppError(404, "Service request not found");
  }

  return sr;
};

export const createServiceRequest = async (
  data: CreateServiceRequestInput,
  createdById: string,
) => {
  return createServiceRequestInternal({
    customerId: data.customerId,
    addressId: data.addressId,
    requestNumber: data.requestNumber,
    type: data.type,
    priority: data.priority,
    status: data.status,
    title: data.title,
    description: data.description,
    scheduledAt: data.scheduledAt,
    createdById,
    assignedToId: data.assignedToId,
  });
};

export const updateServiceRequest = async (
  id: string,
  data: UpdateServiceRequestInput,
  actor: ServiceRequestActorContext,
) => {
  const existingMeta = await authorizeServiceRequestAccess(id, actor);

  if (
    !actor.isStaffOrAdmin &&
    (data.assignedToId !== undefined || data.scheduledAt !== undefined)
  ) {
    throw new AppError(
      403,
      "Only staff or admin can assign technicians or modify schedule",
    );
  }

  if (!actor.isStaffOrAdmin && existingMeta.status !== "OPEN") {
    throw new AppError(
      409,
      "You can only edit a service request while its status is OPEN",
    );
  }

  if (
    existingMeta.status === "COMPLETED" ||
    existingMeta.status === "CANCELLED"
  ) {
    throw new AppError(
      409,
      `Cannot update a service request that is ${existingMeta.status}`,
    );
  }

  return prisma.$transaction(async (tx) => {
    await Promise.all([
      data.addressId !== undefined
        ? ensureAddressBelongsToCustomer(
            tx,
            data.addressId,
            existingMeta.customerId,
          )
        : Promise.resolve(),
      actor.isStaffOrAdmin && data.assignedToId !== undefined
        ? ensureValidTechnician(tx, data.assignedToId)
        : Promise.resolve(),
    ]);

    return tx.serviceRequest.update({
      where: { id },
      data: {
        ...(data.addressId !== undefined && { addressId: data.addressId }),
        ...(data.type !== undefined && { type: data.type }),
        ...(data.priority !== undefined && { priority: data.priority }),
        ...(data.title !== undefined && { title: data.title }),
        ...(data.description !== undefined && {
          description: data.description,
        }),
        ...(actor.isStaffOrAdmin &&
          data.scheduledAt !== undefined && { scheduledAt: data.scheduledAt }),
        ...(actor.isStaffOrAdmin &&
          data.assignedToId !== undefined && {
            assignedToId: data.assignedToId,
          }),
      },
      select: serviceRequestSelect,
    });
  });
};

export const assignServiceRequest = async (
  id: string,
  data: AssignServiceRequestInput,
) => {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.serviceRequest.findUnique({
      where: { id },
      select: { id: true, status: true, scheduledAt: true },
    });

    if (!existing) {
      throw new AppError(404, "Service request not found");
    }

    if (existing.status === "COMPLETED" || existing.status === "CANCELLED") {
      throw new AppError(
        409,
        `Cannot assign a technician to a ${existing.status} service request`,
      );
    }

    await ensureValidTechnician(tx, data.assignedToId);

    const nextScheduledAt =
      data.scheduledAt !== undefined ? data.scheduledAt : existing.scheduledAt;

    let nextStatus = existing.status;
    if (data.assignedToId && existing.status === "OPEN") {
      nextStatus = nextScheduledAt ? "SCHEDULED" : "ACKNOWLEDGED";
    }

    return tx.serviceRequest.update({
      where: { id },
      data: {
        assignedToId: data.assignedToId,
        ...(data.scheduledAt !== undefined && {
          scheduledAt: data.scheduledAt,
        }),
        ...(nextStatus !== existing.status && { status: nextStatus }),
      },
      select: serviceRequestSelect,
    });
  });
};

export const updateServiceRequestStatus = async (
  id: string,
  data: UpdateServiceRequestStatusInput,
  actor: ServiceRequestActorContext,
) => {
  const existingMeta = await authorizeServiceRequestAccess(id, actor);

  if (!actor.isStaffOrAdmin && data.status !== "CANCELLED") {
    throw new AppError(
      403,
      "Only staff or admin can move service requests to this status",
    );
  }

  if (
    !actor.isStaffOrAdmin &&
    existingMeta.status !== "OPEN" &&
    existingMeta.status !== "ACKNOWLEDGED"
  ) {
    throw new AppError(
      409,
      "You can only cancel a service request while it is OPEN or ACKNOWLEDGED",
    );
  }

  return prisma.$transaction(async (tx) => {
    const existing = await tx.serviceRequest.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        completedAt: true,
      },
    });

    if (!existing) {
      throw new AppError(404, "Service request not found");
    }

    if (existing.status === data.status) {
      return tx.serviceRequest.findUniqueOrThrow({
        where: { id },
        select: serviceRequestSelect,
      });
    }

    const allowedNext = VALID_STATUS_TRANSITIONS[existing.status];
    if (!allowedNext.includes(data.status)) {
      throw new AppError(
        409,
        `Invalid service request status transition from ${existing.status} to ${data.status}`,
      );
    }

    const completedAt =
      data.status === "COMPLETED"
        ? (data.completedAt ?? existing.completedAt ?? new Date())
        : undefined;

    return tx.serviceRequest.update({
      where: { id },
      data: {
        status: data.status,
        ...(data.scheduledAt !== undefined && {
          scheduledAt: data.scheduledAt,
        }),
        ...(completedAt !== undefined && { completedAt }),
      },
      select: serviceRequestSelect,
    });
  });
};

export const deleteServiceRequest = async (id: string) => {
  const existing = await prisma.serviceRequest.findUnique({
    where: { id },
    select: { id: true, status: true },
  });

  if (!existing) {
    throw new AppError(404, "Service request not found");
  }

  if (existing.status !== "OPEN" && existing.status !== "CANCELLED") {
    throw new AppError(
      409,
      "Only OPEN or CANCELLED service requests can be deleted",
    );
  }

  await prisma.serviceRequest.delete({
    where: { id },
  });
};
