import { z } from "zod";
import { paginationQuerySchema } from "../../common/utils/pagination.js";

const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const PHONE_REGEX = /^[+\d][\d\s\-()]{6,19}$/;

const optionalNullableString = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((val) => (val === "" ? null : val))
    .nullable()
    .optional();

const optionalNullableEmail = z
  .union([
    z.literal("").transform(() => null),
    z.string().trim().email("Invalid email address").max(255).toLowerCase(),
    z.null(),
  ])
  .optional();

const optionalNullablePhone = z
  .union([
    z.literal("").transform(() => null),
    z
      .string()
      .trim()
      .regex(PHONE_REGEX, "Invalid phone number format")
      .max(20),
    z.null(),
  ])
  .optional();

const optionalNullableGstin = z
  .union([
    z.literal("").transform(() => null),
    z
      .string()
      .trim()
      .toUpperCase()
      .regex(GSTIN_REGEX, "Invalid GSTIN format (expected 15-character GSTIN)"),
    z.null(),
  ])
  .optional();

const optionalNullablePan = z
  .union([
    z.literal("").transform(() => null),
    z
      .string()
      .trim()
      .toUpperCase()
      .regex(PAN_REGEX, "Invalid PAN format (expected 10-character PAN)"),
    z.null(),
  ])
  .optional();

export const customerTypeEnum = z.enum(["INDIVIDUAL", "BUSINESS"]);
export const customerContactRoleEnum = z.enum([
  "OWNER",
  "ADMIN",
  "BILLING",
  "OPERATIONS",
  "OTHER",
]);
export const addressTypeEnum = z.enum(["BILLING", "SHIPPING", "SERVICE", "OTHER"]);
export const dealerStatusEnum = z.enum(["PENDING", "ACTIVE", "SUSPENDED"]);

// ==========================================
// CONTACTS
// ==========================================

export const createCustomerContactSchema = z.object({
  name: z.string().trim().min(2, "Contact name must be at least 2 characters").max(150),
  phone: optionalNullablePhone,
  email: optionalNullableEmail,
  role: customerContactRoleEnum.default("OTHER"),
});

export const updateCustomerContactSchema = z
  .object({
    name: z.string().trim().min(2, "Contact name must be at least 2 characters").max(150).optional(),
    phone: optionalNullablePhone,
    email: optionalNullableEmail,
    role: customerContactRoleEnum.optional(),
  })
  .refine(
    (data) =>
      data.name !== undefined ||
      data.phone !== undefined ||
      data.email !== undefined ||
      data.role !== undefined,
    {
      message: "At least one field must be provided",
    },
  );

// ==========================================
// ADDRESSES
// ==========================================

export const createAddressSchema = z.object({
  type: addressTypeEnum.default("OTHER"),
  label: optionalNullableString(100),
  line1: z.string().trim().min(2, "Address line1 is required").max(255),
  line2: optionalNullableString(255),
  landmark: optionalNullableString(255),
  city: z.string().trim().min(2, "City is required").max(100),
  state: z.string().trim().min(2, "State is required").max(100),
  postalCode: z.string().trim().min(3, "Postal code is required").max(20),
  country: z.string().trim().min(2).max(100).default("India"),
  isDefault: z.boolean().default(false),
});

export const updateAddressSchema = z
  .object({
    type: addressTypeEnum.optional(),
    label: optionalNullableString(100),
    line1: z.string().trim().min(2, "Address line1 cannot be empty").max(255).optional(),
    line2: optionalNullableString(255),
    landmark: optionalNullableString(255),
    city: z.string().trim().min(2, "City cannot be empty").max(100).optional(),
    state: z.string().trim().min(2, "State cannot be empty").max(100).optional(),
    postalCode: z.string().trim().min(3, "Postal code cannot be empty").max(20).optional(),
    country: z.string().trim().min(2, "Country cannot be empty").max(100).optional(),
    isDefault: z.boolean().optional(),
  })
  .refine(
    (data) =>
      data.type !== undefined ||
      data.label !== undefined ||
      data.line1 !== undefined ||
      data.line2 !== undefined ||
      data.landmark !== undefined ||
      data.city !== undefined ||
      data.state !== undefined ||
      data.postalCode !== undefined ||
      data.country !== undefined ||
      data.isDefault !== undefined,
    {
      message: "At least one field must be provided",
    },
  );

// ==========================================
// CUSTOMERS
// ==========================================

const baseCustomerProfileFields = {
  type: customerTypeEnum.default("INDIVIDUAL"),
  name: z.string().trim().min(2, "Customer name must be at least 2 characters").max(150),
  phone: optionalNullablePhone,
  email: optionalNullableEmail,
  gstin: optionalNullableGstin,
  pan: optionalNullablePan,
};

export const createMyCustomerSchema = z.object({
  ...baseCustomerProfileFields,
  addresses: z.array(createAddressSchema).max(10).optional(),
  contacts: z.array(createCustomerContactSchema).max(10).optional(),
});

export const updateMyCustomerSchema = z
  .object({
    type: customerTypeEnum.optional(),
    name: z.string().trim().min(2, "Customer name must be at least 2 characters").max(150).optional(),
    phone: optionalNullablePhone,
    email: optionalNullableEmail,
    gstin: optionalNullableGstin,
    pan: optionalNullablePan,
  })
  .refine(
    (data) =>
      data.type !== undefined ||
      data.name !== undefined ||
      data.phone !== undefined ||
      data.email !== undefined ||
      data.gstin !== undefined ||
      data.pan !== undefined,
    {
      message: "At least one field must be provided",
    },
  );

export const createCustomerSchema = createMyCustomerSchema.extend({
  notes: optionalNullableString(2000),
  userId: z.string().trim().min(1).nullable().optional(),
});

export const updateCustomerSchema = z
  .object({
    type: customerTypeEnum.optional(),
    name: z.string().trim().min(2, "Customer name must be at least 2 characters").max(150).optional(),
    phone: optionalNullablePhone,
    email: optionalNullableEmail,
    gstin: optionalNullableGstin,
    pan: optionalNullablePan,
    notes: optionalNullableString(2000),
    userId: z.string().trim().min(1).nullable().optional(),
  })
  .refine(
    (data) =>
      data.type !== undefined ||
      data.name !== undefined ||
      data.phone !== undefined ||
      data.email !== undefined ||
      data.gstin !== undefined ||
      data.pan !== undefined ||
      data.notes !== undefined ||
      data.userId !== undefined,
    {
      message: "At least one field must be provided",
    },
  );

export const listCustomersQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
  type: customerTypeEnum.optional(),
  hasDealer: z.enum(["true", "false"]).optional(),
  dealerStatus: dealerStatusEnum.optional(),
  sortBy: z.enum(["name", "createdAt", "updatedAt"]).default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

// ==========================================
// ROUTE PARAMS
// ==========================================

export const customerIdParamSchema = z.object({
  customerId: z.string().trim().min(1, "Customer ID is required"),
});

export const contactIdParamSchema = z.object({
  contactId: z.string().trim().min(1, "Contact ID is required"),
});

export const customerContactParamsSchema = z.object({
  customerId: z.string().trim().min(1, "Customer ID is required"),
  contactId: z.string().trim().min(1, "Contact ID is required"),
});

export const addressIdParamSchema = z.object({
  addressId: z.string().trim().min(1, "Address ID is required"),
});

export const customerAddressParamsSchema = z.object({
  customerId: z.string().trim().min(1, "Customer ID is required"),
  addressId: z.string().trim().min(1, "Address ID is required"),
});
