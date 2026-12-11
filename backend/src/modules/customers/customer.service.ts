import { prisma } from "../../common/config/db/prisma.js";
import  AppError  from "../../common/utils/api-error.js";
import { buildPaginationMeta } from "../../common/utils/pagination.js";
import type { AddressType, Prisma } from "../../../generated/prisma/client";
import type {
  CreateMyCustomerInput,
  UpdateMyCustomerInput,
  CreateCustomerInput,
  UpdateCustomerInput,
  ListCustomersQuery,
  CreateCustomerContactInput,
  UpdateCustomerContactInput,
  CreateAddressInput,
  UpdateAddressInput,
  CustomerActorContext,
} from "./customer.types.js";

const contactSelect = {
  id: true,
  customerId: true,
  name: true,
  phone: true,
  email: true,
  role: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.CustomerContactSelect;

const addressSelect = {
  id: true,
  customerId: true,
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
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.AddressSelect;

const customerPublicSelect = {
  id: true,
  type: true,
  name: true,
  phone: true,
  email: true,
  gstin: true,
  pan: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
  addresses: {
    orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
    select: addressSelect,
  },
  contacts: {
    orderBy: [{ createdAt: "asc" }],
    select: contactSelect,
  },
  dealer: {
    select: {
      id: true,
      status: true,
      creditLimit: true,
      createdAt: true,
      updatedAt: true,
    },
  },
} satisfies Prisma.CustomerSelect;

const customerStaffSelect = {
  ...customerPublicSelect,
  notes: true,
  user: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
  dealer: {
    select: {
      id: true,
      status: true,
      creditLimit: true,
      notes: true,
      createdAt: true,
      updatedAt: true,
    },
  },
} satisfies Prisma.CustomerSelect;

const getCustomerSelect = (isStaffOrAdmin: boolean) => {
  return isStaffOrAdmin ? customerStaffSelect : customerPublicSelect;
};

const ensureUniqueGstin = async (
  gstin: string | null | undefined,
  excludeCustomerId?: string,
) => {
  if (!gstin) {
    return;
  }

  const existing = await prisma.customer.findFirst({
    where: {
      gstin,
      ...(excludeCustomerId !== undefined && { id: { not: excludeCustomerId } }),
    },
    select: { id: true },
  });

  if (existing) {
    throw new AppError(409, "A customer with this GSTIN already exists");
  }
};

const ensureUserLinkAvailable = async (
  userId: string | null | undefined,
  excludeCustomerId?: string,
) => {
  if (!userId) {
    return;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true },
  });

  if (!user) {
    throw new AppError(404, "User account not found");
  }

  const linkedCustomer = await prisma.customer.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (linkedCustomer && linkedCustomer.id !== excludeCustomerId) {
    throw new AppError(409, "This user account is already linked to another customer");
  }
};

const normalizeInitialAddresses = (addresses?: CreateAddressInput[]) => {
  if (!addresses || addresses.length === 0) {
    return undefined;
  }

  // Keep only the last isDefault=true per address type to prevent conflicting defaults
  const lastDefaultIndexByType = new Map<AddressType, number>();
  addresses.forEach((addr, idx) => {
    if (addr.isDefault) {
      lastDefaultIndexByType.set(addr.type, idx);
    }
  });

  return addresses.map((addr, idx) => ({
    type: addr.type,
    line1: addr.line1,
    city: addr.city,
    state: addr.state,
    postalCode: addr.postalCode,
    country: addr.country,
    isDefault:
      addr.isDefault && lastDefaultIndexByType.get(addr.type) === idx,
    ...(addr.label !== undefined && { label: addr.label }),
    ...(addr.line2 !== undefined && { line2: addr.line2 }),
    ...(addr.landmark !== undefined && { landmark: addr.landmark }),
  }));
};

const authorizeCustomerAccess = async (
  customerId: string,
  actor: CustomerActorContext,
) => {
  const customer = await prisma.customer.findUnique({
    where: { id: customerId },
    select: { id: true, userId: true },
  });

  if (!customer) {
    throw new AppError(404, "Customer not found");
  }

  if (!actor.isStaffOrAdmin && customer.userId !== actor.userId) {
    throw new AppError(403, "You do not have permission to access this customer");
  }

  return customer;
};

export const getCustomerIdByUserId = async (userId: string): Promise<string> => {
  const customer = await prisma.customer.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!customer) {
    throw new AppError(404, "Customer profile not found for this account");
  }

  return customer.id;
};

// ==========================================
// CUSTOMERS
// ==========================================

export const getMyCustomerProfile = async (userId: string) => {
  const customer = await prisma.customer.findUnique({
    where: { userId },
    select: customerPublicSelect,
  });

  if (!customer) {
    throw new AppError(404, "Customer profile not found for this account");
  }

  return customer;
};

export const createMyCustomerProfile = async (
  userId: string,
  data: CreateMyCustomerInput,
) => {
  const existingForUser = await prisma.customer.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (existingForUser) {
    throw new AppError(409, "Customer profile already exists for this account");
  }

  await ensureUniqueGstin(data.gstin);

  const normalizedAddresses = normalizeInitialAddresses(data.addresses);

  return prisma.$transaction(async (tx) => {
    return tx.customer.create({
      data: {
        userId,
        type: data.type,
        name: data.name,
        ...(data.phone !== undefined && { phone: data.phone }),
        ...(data.email !== undefined && { email: data.email }),
        ...(data.gstin !== undefined && { gstin: data.gstin }),
        ...(data.pan !== undefined && { pan: data.pan }),
        ...(normalizedAddresses !== undefined && {
          addresses: { create: normalizedAddresses },
        }),
        ...(data.contacts !== undefined &&
          data.contacts.length > 0 && {
            contacts: {
              create: data.contacts.map((contact) => ({
                name: contact.name,
                role: contact.role,
                ...(contact.phone !== undefined && { phone: contact.phone }),
                ...(contact.email !== undefined && { email: contact.email }),
              })),
            },
          }),
      },
      select: customerPublicSelect,
    });
  });
};

export const updateMyCustomerProfile = async (
  userId: string,
  data: UpdateMyCustomerInput,
) => {
  const customerId = await getCustomerIdByUserId(userId);
  await ensureUniqueGstin(data.gstin, customerId);

  return prisma.customer.update({
    where: { id: customerId },
    data: {
      ...(data.type !== undefined && { type: data.type }),
      ...(data.name !== undefined && { name: data.name }),
      ...(data.phone !== undefined && { phone: data.phone }),
      ...(data.email !== undefined && { email: data.email }),
      ...(data.gstin !== undefined && { gstin: data.gstin }),
      ...(data.pan !== undefined && { pan: data.pan }),
    },
    select: customerPublicSelect,
  });
};

export const listCustomers = async (query: ListCustomersQuery) => {
  const {
    page,
    limit,
    search,
    type,
    hasDealer,
    dealerStatus,
    sortBy,
    sortOrder,
  } = query;

  const skip = (page - 1) * limit;

  const where: Prisma.CustomerWhereInput = {
    ...(type !== undefined && { type }),
    ...(hasDealer === "true" && { dealer: { isNot: null } }),
    ...(hasDealer === "false" && { dealer: { is: null } }),
    ...(dealerStatus !== undefined && {
      dealer: { is: { status: dealerStatus } },
    }),
    ...(search !== undefined &&
      search.length > 0 && {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { phone: { contains: search, mode: "insensitive" } },
          { email: { contains: search, mode: "insensitive" } },
          { gstin: { contains: search, mode: "insensitive" } },
          { pan: { contains: search, mode: "insensitive" } },
        ],
      }),
  };

  const [items, total] = await Promise.all([
    prisma.customer.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      select: {
        id: true,
        type: true,
        name: true,
        phone: true,
        email: true,
        gstin: true,
        pan: true,
        userId: true,
        createdAt: true,
        updatedAt: true,
        dealer: {
          select: {
            id: true,
            status: true,
            creditLimit: true,
          },
        },
        _count: {
          select: {
            addresses: true,
            contacts: true,
          },
        },
      },
    }),
    prisma.customer.count({ where }),
  ]);

  return {
    items,
    pagination: buildPaginationMeta(page, limit, total),
  };
};

export const getCustomerById = async (
  customerId: string,
  actor: CustomerActorContext,
) => {
  await authorizeCustomerAccess(customerId, actor);

  const customer = await prisma.customer.findUnique({
    where: { id: customerId },
    select: getCustomerSelect(actor.isStaffOrAdmin),
  });

  if (!customer) {
    throw new AppError(404, "Customer not found");
  }

  return customer;
};

export const createCustomer = async (data: CreateCustomerInput) => {
  await Promise.all([
    ensureUniqueGstin(data.gstin),
    ensureUserLinkAvailable(data.userId),
  ]);

  const normalizedAddresses = normalizeInitialAddresses(data.addresses);

  return prisma.$transaction(async (tx) => {
    return tx.customer.create({
      data: {
        type: data.type,
        name: data.name,
        ...(data.phone !== undefined && { phone: data.phone }),
        ...(data.email !== undefined && { email: data.email }),
        ...(data.gstin !== undefined && { gstin: data.gstin }),
        ...(data.pan !== undefined && { pan: data.pan }),
        ...(data.notes !== undefined && { notes: data.notes }),
        ...(data.userId !== undefined && { userId: data.userId }),
        ...(normalizedAddresses !== undefined && {
          addresses: { create: normalizedAddresses },
        }),
        ...(data.contacts !== undefined &&
          data.contacts.length > 0 && {
            contacts: {
              create: data.contacts.map((contact) => ({
                name: contact.name,
                role: contact.role,
                ...(contact.phone !== undefined && { phone: contact.phone }),
                ...(contact.email !== undefined && { email: contact.email }),
              })),
            },
          }),
      },
      select: customerStaffSelect,
    });
  });
};

export const updateCustomer = async (
  customerId: string,
  data: UpdateCustomerInput,
  actor: CustomerActorContext,
) => {
  await authorizeCustomerAccess(customerId, actor);

  if (
    !actor.isStaffOrAdmin &&
    (data.userId !== undefined || data.notes !== undefined)
  ) {
    throw new AppError(
      403,
      "Only staff or admin can update account links or internal notes",
    );
  }

  await Promise.all([
    ensureUniqueGstin(data.gstin, customerId),
    actor.isStaffOrAdmin && data.userId !== undefined
      ? ensureUserLinkAvailable(data.userId, customerId)
      : Promise.resolve(),
  ]);

  return prisma.customer.update({
    where: { id: customerId },
    data: {
      ...(data.type !== undefined && { type: data.type }),
      ...(data.name !== undefined && { name: data.name }),
      ...(data.phone !== undefined && { phone: data.phone }),
      ...(data.email !== undefined && { email: data.email }),
      ...(data.gstin !== undefined && { gstin: data.gstin }),
      ...(data.pan !== undefined && { pan: data.pan }),
      ...(actor.isStaffOrAdmin &&
        data.notes !== undefined && { notes: data.notes }),
      ...(actor.isStaffOrAdmin &&
        data.userId !== undefined && { userId: data.userId }),
    },
    select: getCustomerSelect(actor.isStaffOrAdmin),
  });
};

export const deleteCustomer = async (customerId: string) => {
  const existing = await prisma.customer.findUnique({
    where: { id: customerId },
    select: { id: true },
  });

  if (!existing) {
    throw new AppError(404, "Customer not found");
  }

  const [order, invoice, payment, serviceRequest] = await Promise.all([
    prisma.salesOrder.findFirst({ where: { customerId }, select: { id: true } }),
    prisma.salesInvoice.findFirst({ where: { customerId }, select: { id: true } }),
    prisma.payment.findFirst({ where: { customerId }, select: { id: true } }),
    prisma.serviceRequest.findFirst({ where: { customerId }, select: { id: true } }),
  ]);

  if (order || invoice || payment || serviceRequest) {
    throw new AppError(
      409,
      "Cannot delete customer because they have associated orders, invoices, payments, or service requests",
    );
  }

  await prisma.customer.delete({
    where: { id: customerId },
  });
};

// ==========================================
// CUSTOMER CONTACTS
// ==========================================

export const listCustomerContacts = async (
  customerId: string,
  actor: CustomerActorContext,
) => {
  await authorizeCustomerAccess(customerId, actor);

  return prisma.customerContact.findMany({
    where: { customerId },
    orderBy: [{ createdAt: "asc" }],
    select: contactSelect,
  });
};

export const getCustomerContactById = async (
  customerId: string,
  contactId: string,
  actor: CustomerActorContext,
) => {
  await authorizeCustomerAccess(customerId, actor);

  const contact = await prisma.customerContact.findFirst({
    where: { id: contactId, customerId },
    select: contactSelect,
  });

  if (!contact) {
    throw new AppError(404, "Customer contact not found");
  }

  return contact;
};

export const createCustomerContact = async (
  customerId: string,
  data: CreateCustomerContactInput,
  actor: CustomerActorContext,
) => {
  await authorizeCustomerAccess(customerId, actor);

  return prisma.customerContact.create({
    data: {
      customerId,
      name: data.name,
      role: data.role,
      ...(data.phone !== undefined && { phone: data.phone }),
      ...(data.email !== undefined && { email: data.email }),
    },
    select: contactSelect,
  });
};

export const updateCustomerContact = async (
  customerId: string,
  contactId: string,
  data: UpdateCustomerContactInput,
  actor: CustomerActorContext,
) => {
  await authorizeCustomerAccess(customerId, actor);

  const existing = await prisma.customerContact.findFirst({
    where: { id: contactId, customerId },
    select: { id: true },
  });

  if (!existing) {
    throw new AppError(404, "Customer contact not found");
  }

  return prisma.customerContact.update({
    where: { id: contactId },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.phone !== undefined && { phone: data.phone }),
      ...(data.email !== undefined && { email: data.email }),
      ...(data.role !== undefined && { role: data.role }),
    },
    select: contactSelect,
  });
};

export const deleteCustomerContact = async (
  customerId: string,
  contactId: string,
  actor: CustomerActorContext,
) => {
  await authorizeCustomerAccess(customerId, actor);

  const existing = await prisma.customerContact.findFirst({
    where: { id: contactId, customerId },
    select: { id: true },
  });

  if (!existing) {
    throw new AppError(404, "Customer contact not found");
  }

  await prisma.customerContact.delete({
    where: { id: contactId },
  });
};

// ==========================================
// ADDRESSES
// ==========================================

export const listCustomerAddresses = async (
  customerId: string,
  actor: CustomerActorContext,
) => {
  await authorizeCustomerAccess(customerId, actor);

  return prisma.address.findMany({
    where: { customerId },
    orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
    select: addressSelect,
  });
};

export const getCustomerAddressById = async (
  customerId: string,
  addressId: string,
  actor: CustomerActorContext,
) => {
  await authorizeCustomerAccess(customerId, actor);

  const address = await prisma.address.findFirst({
    where: { id: addressId, customerId },
    select: addressSelect,
  });

  if (!address) {
    throw new AppError(404, "Address not found");
  }

  return address;
};

export const createCustomerAddress = async (
  customerId: string,
  data: CreateAddressInput,
  actor: CustomerActorContext,
) => {
  await authorizeCustomerAccess(customerId, actor);

  return prisma.$transaction(async (tx) => {
    if (data.isDefault) {
      await tx.address.updateMany({
        where: {
          customerId,
          type: data.type,
          isDefault: true,
        },
        data: { isDefault: false },
      });
    }

    return tx.address.create({
      data: {
        customerId,
        type: data.type,
        line1: data.line1,
        city: data.city,
        state: data.state,
        postalCode: data.postalCode,
        country: data.country,
        isDefault: data.isDefault,
        ...(data.label !== undefined && { label: data.label }),
        ...(data.line2 !== undefined && { line2: data.line2 }),
        ...(data.landmark !== undefined && { landmark: data.landmark }),
      },
      select: addressSelect,
    });
  });
};

export const updateCustomerAddress = async (
  customerId: string,
  addressId: string,
  data: UpdateAddressInput,
  actor: CustomerActorContext,
) => {
  await authorizeCustomerAccess(customerId, actor);

  return prisma.$transaction(async (tx) => {
    const existing = await tx.address.findFirst({
      where: { id: addressId, customerId },
      select: { id: true, type: true, isDefault: true },
    });

    if (!existing) {
      throw new AppError(404, "Address not found");
    }

    const nextType = data.type ?? existing.type;
    const nextIsDefault = data.isDefault ?? existing.isDefault;

    if (nextIsDefault) {
      await tx.address.updateMany({
        where: {
          customerId,
          type: nextType,
          id: { not: addressId },
          isDefault: true,
        },
        data: { isDefault: false },
      });
    }

    return tx.address.update({
      where: { id: addressId },
      data: {
        ...(data.type !== undefined && { type: data.type }),
        ...(data.label !== undefined && { label: data.label }),
        ...(data.line1 !== undefined && { line1: data.line1 }),
        ...(data.line2 !== undefined && { line2: data.line2 }),
        ...(data.landmark !== undefined && { landmark: data.landmark }),
        ...(data.city !== undefined && { city: data.city }),
        ...(data.state !== undefined && { state: data.state }),
        ...(data.postalCode !== undefined && { postalCode: data.postalCode }),
        ...(data.country !== undefined && { country: data.country }),
        ...(data.isDefault !== undefined && { isDefault: data.isDefault }),
      },
      select: addressSelect,
    });
  });
};

export const deleteCustomerAddress = async (
  customerId: string,
  addressId: string,
  actor: CustomerActorContext,
) => {
  await authorizeCustomerAccess(customerId, actor);

  const existing = await prisma.address.findFirst({
    where: { id: addressId, customerId },
    select: { id: true },
  });

  if (!existing) {
    throw new AppError(404, "Address not found");
  }

  await prisma.address.delete({
    where: { id: addressId },
  });
};
