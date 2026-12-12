export type UserRole = "CUSTOMER" | "DEALER" | "STAFF" | "ADMIN";
export type DashboardLayoutRole = "user" | "dealer" | "admin";

export type CustomerType = "INDIVIDUAL" | "BUSINESS";
export type CustomerContactRole = "OWNER" | "ADMIN" | "BILLING" | "OPERATIONS" | "OTHER";
export type DealerStatus = "PENDING" | "ACTIVE" | "SUSPENDED";
export type AddressType = "BILLING" | "SHIPPING" | "SERVICE" | "OTHER";
export type ProductStatus = "ACTIVE" | "INACTIVE" | "DISCONTINUED";
export type OrderStatus = "DRAFT" | "PENDING" | "CONFIRMED" | "FULFILLED" | "CANCELLED";
export type InvoiceStatus = "DRAFT" | "ISSUED" | "PARTIALLY_PAID" | "PAID" | "VOID";
export type PaymentMethod =
  | "CASH"
  | "BANK_TRANSFER"
  | "UPI"
  | "CARD"
  | "CHEQUE"
  | "ONLINE"
  | "OTHER";
export type PaymentStatus = "PENDING" | "COMPLETED" | "FAILED" | "REFUNDED";
export type ServiceRequestType =
  | "INSTALLATION"
  | "REPAIR"
  | "MAINTENANCE"
  | "INSPECTION"
  | "OTHER";
export type Priority = "LOW" | "NORMAL" | "HIGH" | "URGENT";
export type ServiceRequestStatus =
  | "OPEN"
  | "ACKNOWLEDGED"
  | "SCHEDULED"
  | "IN_PROGRESS"
  | "WAITING_FOR_PARTS"
  | "COMPLETED"
  | "CANCELLED";

export interface Address {
  id: string;
  customerId?: string;
  type: AddressType;
  label: string | null;
  line1: string;
  line2: string | null;
  landmark: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface CustomerContact {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  role: CustomerContactRole;
}

export interface DealerSummary {
  id: string;
  status: DealerStatus;
  creditLimit: string;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CustomerProfile {
  id: string;
  type: CustomerType;
  name: string;
  phone: string | null;
  email: string | null;
  gstin: string | null;
  pan: string | null;
  userId: string | null;
  notes?: string | null;
  addresses?: Address[];
  contacts?: CustomerContact[];
  dealer?: DealerSummary | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface DealerRecord {
  id: string;
  customerId: string;
  status: DealerStatus;
  creditLimit: string;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  customer: {
    id: string;
    type: CustomerType;
    name: string;
    phone: string | null;
    email: string | null;
    gstin: string | null;
    pan: string | null;
    userId: string | null;
    addresses?: Address[];
    contacts?: CustomerContact[];
  };
}

export interface CurrentUserProfile {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  createdAt: string;
  updatedAt: string;
  roleAssignments: Array<{ role: UserRole }>;
  customerProfile: {
    id: string;
    type: CustomerType;
    name: string;
    phone: string | null;
    dealer: {
      id: string;
      status: DealerStatus;
      creditLimit: string;
    } | null;
  } | null;
}

export interface ProductItem {
  id: string;
  sku: string;
  name: string;
  description: string | null;
  status: ProductStatus;
  sellingPrice: string;
  gstRate: string;
  category: { id: string; name: string } | null;
  brand: { id: string; name: string } | null;
  images?: Array<{ id: string; url: string; altText: string | null }>;
}

export interface SalesOrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: string;
  gstRate: string;
  lineTotal: string;
}

export interface SalesOrder {
  id: string;
  orderNumber: string;
  customerId: string;
  status: OrderStatus;
  orderDate: string;
  subtotal: string;
  discountAmount: string;
  taxAmount: string;
  totalAmount: string;
  notes: string | null;
  customer?: {
    id: string;
    type: CustomerType;
    name: string;
    phone: string | null;
    email: string | null;
    gstin: string | null;
  };
  items: SalesOrderItem[];
  invoices?: Array<{
    id: string;
    invoiceNumber: string;
    status: InvoiceStatus;
    totalAmount: string;
  }>;
}

export interface InvoiceItem {
  id: string;
  invoiceId: string;
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: string;
  gstRate: string;
  lineTotal: string;
}

export interface SalesInvoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  orderId: string | null;
  status: InvoiceStatus;
  issueDate: string | null;
  dueDate: string | null;
  subtotal: string;
  discountAmount: string;
  taxAmount: string;
  totalAmount: string;
  notes: string | null;
  customer?: {
    id: string;
    type: CustomerType;
    name: string;
    phone: string | null;
    email: string | null;
    gstin: string | null;
  };
  order?: {
    id: string;
    orderNumber: string;
    status: OrderStatus;
    orderDate: string;
  } | null;
  items?: InvoiceItem[];
  allocations?: Array<{
    id: string;
    paymentId: string;
    amount: string;
    createdAt: string;
  }>;
}

export interface PaymentRecord {
  id: string;
  customerId: string;
  amount: string;
  method: PaymentMethod;
  status: PaymentStatus;
  paymentDate: string;
  reference: string | null;
  notes: string | null;
  allocations?: Array<{
    id: string;
    invoiceId: string;
    amount: string;
    invoice?: {
      id: string;
      invoiceNumber: string;
      status: InvoiceStatus;
      totalAmount: string;
      dueDate: string | null;
    };
  }>;
}

export interface OutstandingOpenInvoice {
  id: string;
  invoiceNumber: string;
  status: InvoiceStatus;
  issueDate: string | null;
  dueDate: string | null;
  totalAmount: string;
  paidAmount: string;
  balanceDue: string;
  isOverdue: boolean;
}

export interface OutstandingSummary {
  customer: {
    id: string;
    type: CustomerType;
    name: string;
    phone: string | null;
    email: string | null;
    gstin: string | null;
    dealer: DealerSummary | null;
  };
  summary: {
    totalInvoiced: string;
    totalCompletedPayments: string;
    totalAllocatedPayments: string;
    unallocatedCredit: string;
    totalInvoiceBalanceDue: string;
    netOutstandingBalance: string;
    overdueAmount: string;
    completedPaymentCount: number;
    openInvoiceCount: number;
  };
  openInvoices: OutstandingOpenInvoice[];
}

export interface ServiceRequest {
  id: string;
  requestNumber: string | null;
  customerId: string;
  addressId: string | null;
  type: ServiceRequestType;
  priority: Priority;
  status: ServiceRequestStatus;
  title: string;
  description: string | null;
  scheduledAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  customer?: {
    id: string;
    type: CustomerType;
    name: string;
    phone: string | null;
    email: string | null;
  };
  address?: Address | null;
  assignedTo?: {
    id: string;
    name: string;
    email: string;
  } | null;
}

export interface AdminDashboardOverview {
  period: {
    fromDate: string | null;
    toDate: string | null;
  };
  sales: {
    invoiceCount: number;
    totalSubtotal: string;
    totalDiscountAmount: string;
    totalTaxAmount: string;
    totalSalesAmount: string;
    byStatus: Record<string, { count: number; totalAmount: string }>;
  };
  orders: {
    totalOrders: number;
    activeOrderValue: string;
    byStatus: Record<string, { count: number; totalAmount: string }>;
    recentOrders: Array<{
      id: string;
      orderNumber: string;
      status: OrderStatus;
      orderDate: string;
      totalAmount: string;
      customer: {
        id: string;
        name: string;
      };
    }>;
  };
  stockAlerts: {
    totalTrackedProducts: number;
    totalUnitsInStock: number;
    lowStockCount: number;
    outOfStockCount: number;
    alerts: Array<{
      productId: string;
      quantity: number;
      reorderLevel: number;
      updatedAt: string;
      product: {
        id: string;
        sku: string;
        name: string;
        category: { id: string; name: string } | null;
        brand: { id: string; name: string } | null;
      };
    }>;
  };
  payments: {
    totalCollected: string;
    completedPaymentCount: number;
    pendingPaymentsAmount: string;
    pendingPaymentsCount: number;
    totalInvoiceBalanceDue: string;
    netCustomerOutstanding: string;
    overdueInvoicesCount: number;
    overdueAmount: string;
    byMethod: Array<{
      method: PaymentMethod;
      count: number;
      amount: string;
    }>;
  };
  businessStats: {
    customers: {
      total: number;
      individual: number;
      business: number;
    };
    dealers: {
      total: number;
      pending: number;
      active: number;
      suspended: number;
    };
    products: {
      total: number;
      active: number;
      inactive: number;
      discontinued: number;
    };
    serviceRequests: {
      total: number;
      open: number;
      acknowledged: number;
      scheduled: number;
      inProgress: number;
      waitingForParts: number;
      completed: number;
      cancelled: number;
      openUrgentCount: number;
    };
  };
}

export interface AdminSalesAnalytics {
  period: {
    fromDate: string | null;
    toDate: string | null;
  };
  summary: {
    invoiceCount: number;
    totalSubtotal: string;
    totalDiscountAmount: string;
    totalTaxAmount: string;
    totalSalesAmount: string;
  };
  topProducts: Array<{
    productId: string;
    productName: string;
    sku: string;
    quantitySold: number;
    revenue: string;
  }>;
  monthlyTrend: Array<{
    month: string;
    invoiceCount: number;
    totalSales: string;
    totalTax: string;
  }>;
}

export interface AdminOverdueInvoice {
  id: string;
  invoiceNumber: string;
  status: InvoiceStatus;
  issueDate: string | null;
  dueDate: string | null;
  totalAmount: string;
  paidAmount: string;
  balanceDue: string;
  customer: {
    id: string;
    name: string;
    phone: string | null;
  };
}

export interface AdminOutstandingReport {
  customers: Array<{
    customer: {
      id: string;
      type: CustomerType;
      name: string;
      phone: string | null;
      email: string | null;
      gstin: string | null;
      dealer: DealerSummary | null;
    };
    totalInvoiced: string;
    totalPaid: string;
    outstandingBalance: string;
    invoiceCount?: number;
    paymentCount?: number;
  }>;
  overdueInvoices: AdminOverdueInvoice[];
}
