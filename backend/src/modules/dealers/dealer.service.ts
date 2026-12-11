import { prisma } from "../../common/config/db/prisma.js";
import AppError  from "../../common/utils/api-error.js";
import { buildPaginationMeta } from "../../common/utils/pagination.js";
import type { Prisma } from "../../../generated/prisma/client";
import {
  createCustomer,
  createMyCustomerProfile,
} from "../customers/customer.service.js";
import type {
  ApplyDealerInput,
  CreateDealerInput,
  UpdateDealerInput,
  ListDealersQuery,
  DealerActorContext,
} from "./dealer.types.js";

const dealerPublicSelect = {
  id: true,
  customerId: true,
  status: true,
  creditLimit: true,
  createdAt: true,
  updatedAt: true,
  customer: {
    select: {
      id: true,
      type: true,
      name: true,
      phone: true,
      email: true,
      gstin: true,
      pan: true,
      userId: true,
      addresses: {
        orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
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
          isDefault: true,
        },
      },
      contacts: {
        orderBy: [{ createdAt: "asc" }],
        select: {
          id: true,
          name: true,
          phone: true,
          email: true,
          role: true,
        },
      },
    },
  },
} satisfies Prisma.DealerSelect;

const dealerStaffSelect = {
  ...dealerPublicSelect,
  notes: true,
} satisfies Prisma.DealerSelect;

export const getMyDealerProfile = async (userId: string) => {
  const dealer = await prisma.dealer.findFirst({
    where: {
      customer: {
        userId,
      },
    },
    select: dealerPublicSelect,
  });

  if (!dealer) {
    throw new AppError(404, "Dealer profile not found for this account");
  }

  return dealer;
};

export const applyForDealer = async (
  userId: string,
  data: ApplyDealerInput,
) => {
  const existingCustomer = await prisma.customer.findUnique({
    where: { userId },
    select: {
      id: true,
      dealer: { select: { id: true } },
    },
  });

  if (existingCustomer?.dealer) {
    throw new AppError(409, "A dealer profile already exists for this account");
  }

  let customerId: string;

  if (existingCustomer) {
    customerId = existingCustomer.id;
  } else {
    if (!data.customer) {
      throw new AppError(
        400,
        "Customer details are required because this account does not have a customer profile yet",
      );
    }
    const createdCustomer = await createMyCustomerProfile(userId, data.customer);
    customerId = createdCustomer.id;
  }

  return prisma.dealer.create({
    data: {
      customerId,
      status: "PENDING",
      creditLimit: "0",
    },
    select: dealerPublicSelect,
  });
};

export const listDealers = async (query: ListDealersQuery) => {
  const { page, limit, status, search, sortBy, sortOrder } = query;
  const skip = (page - 1) * limit;

  const where: Prisma.DealerWhereInput = {
    ...(status !== undefined && { status }),
    ...(search !== undefined &&
      search.length > 0 && {
        customer: {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { phone: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
            { gstin: { contains: search, mode: "insensitive" } },
            { pan: { contains: search, mode: "insensitive" } },
          ],
        },
      }),
  };

  const [items, total] = await Promise.all([
    prisma.dealer.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      select: {
        id: true,
        customerId: true,
        status: true,
        creditLimit: true,
        notes: true,
        createdAt: true,
        updatedAt: true,
        customer: {
          select: {
            id: true,
            type: true,
            name: true,
            phone: true,
            email: true,
            gstin: true,
            pan: true,
            userId: true,
          },
        },
      },
    }),
    prisma.dealer.count({ where }),
  ]);

  return {
    items,
    pagination: buildPaginationMeta(page, limit, total),
  };
};

export const getDealerById = async (
  dealerId: string,
  actor: DealerActorContext,
) => {
  const dealerMeta = await prisma.dealer.findUnique({
    where: { id: dealerId },
    select: {
      id: true,
      customer: {
        select: {
          userId: true,
        },
      },
    },
  });

  if (!dealerMeta) {
    throw new AppError(404, "Dealer not found");
  }

  if (!actor.isStaffOrAdmin && dealerMeta.customer.userId !== actor.userId) {
    throw new AppError(403, "You do not have permission to access this dealer");
  }

  const dealer = await prisma.dealer.findUnique({
    where: { id: dealerId },
    select: actor.isStaffOrAdmin ? dealerStaffSelect : dealerPublicSelect,
  });

  if (!dealer) {
    throw new AppError(404, "Dealer not found");
  }

  return dealer;
};

export const createDealer = async (data: CreateDealerInput) => {
  let targetCustomerId: string;

  if (data.customerId !== undefined) {
    const existingCustomer = await prisma.customer.findUnique({
      where: { id: data.customerId },
      select: {
        id: true,
        dealer: { select: { id: true } },
      },
    });

    if (!existingCustomer) {
      throw new AppError(404, "Customer not found");
    }

    if (existingCustomer.dealer) {
      throw new AppError(409, "This customer already has a dealer profile");
    }

    targetCustomerId = existingCustomer.id;
  } else if (data.customer !== undefined) {
    const createdCustomer = await createCustomer(data.customer);
    targetCustomerId = createdCustomer.id;
  } else {
    throw new AppError(400, "Either customerId or customer details must be provided");
  }

  return prisma.dealer.create({
    data: {
      customerId: targetCustomerId,
      status: data.status,
      ...(data.creditLimit !== undefined && { creditLimit: data.creditLimit }),
      ...(data.notes !== undefined && { notes: data.notes }),
    },
    select: dealerStaffSelect,
  });
};

export const updateDealer = async (dealerId: string, data: UpdateDealerInput) => {
  const existing = await prisma.dealer.findUnique({
    where: { id: dealerId },
    select: { id: true },
  });

  if (!existing) {
    throw new AppError(404, "Dealer not found");
  }

  return prisma.dealer.update({
    where: { id: dealerId },
    data: {
      ...(data.status !== undefined && { status: data.status }),
      ...(data.creditLimit !== undefined && { creditLimit: data.creditLimit }),
      ...(data.notes !== undefined && { notes: data.notes }),
    },
    select: dealerStaffSelect,
  });
};

export const deleteDealer = async (dealerId: string) => {
  const existing = await prisma.dealer.findUnique({
    where: { id: dealerId },
    select: { id: true },
  });

  if (!existing) {
    throw new AppError(404, "Dealer not found");
  }

  await prisma.dealer.delete({
    where: { id: dealerId },
  });
};
