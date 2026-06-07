// ---------------------------------------------------------------------------
// Shared domain types for the BUP Cafeteria platform.
// Timestamps cross the API as ISO 8601 strings (Mongo stores real Dates; JSON
// serialization turns them into strings). `ISODate` documents that intent.
// ---------------------------------------------------------------------------

export type ISODate = string;

export type UserRole = "customer" | "manager" | "kitchen" | "superAdmin";

export type PaymentMethod = "bkash" | "nagad";

export type PaymentStatus = "pending" | "submitted" | "approved" | "rejected";

export type OrderStatus =
  | "pending_payment"
  | "payment_submitted"
  | "payment_approved"
  | "preparing"
  | "ready"
  | "collected"
  | "payment_rejected"
  | "cancelled";

export type NotificationType = "payment" | "order" | "system";

// ---------------------------------------------------------------------------

export interface AppUser {
  uid: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  cafeteriaId: string | null;
  profileImage: string | null;
  notificationToken: string | null;
  isActive: boolean;
  createdAt: ISODate;
  updatedAt: ISODate;
}

export interface Cafeteria {
  id: string;
  name: string;
  code: string;
  description: string;
  location: string;
  managerId: string | null;
  active: boolean;
  createdAt: ISODate;
  updatedAt: ISODate;
}

export interface Category {
  id: string;
  cafeteriaId: string;
  name: string;
  description: string;
  active: boolean;
  sortOrder: number;
  createdAt: ISODate;
  updatedAt: ISODate;
}

export interface MenuItem {
  id: string;
  cafeteriaId: string;
  categoryId: string;
  name: string;
  description: string;
  imageUrl: string | null;
  price: number;
  available: boolean;
  preparationTime: number;
  createdAt: ISODate;
  updatedAt: ISODate;
}

export interface CartItem {
  menuItemId: string;
  cafeteriaId: string;
  categoryId: string;
  name: string;
  price: number;
  quantity: number;
  totalPrice: number;
}

export interface Cart {
  userId: string;
  cafeteriaId: string | null;
  items: CartItem[];
  subtotal: number;
  updatedAt: ISODate;
}

export interface OrderItem {
  menuItemId: string;
  itemName: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  cafeteriaId: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  subtotal: number;
  serviceCharge: number;
  totalAmount: number;
  paymentMethod: PaymentMethod | null;
  senderNumber: string | null;
  transactionId: string | null;
  paymentStatus: PaymentStatus;
  pickupToken: string | null;
  orderStatus: OrderStatus;
  approvedBy: string | null;
  rejectedBy: string | null;
  rejectionReason: string | null;
  createdAt: ISODate;
  updatedAt: ISODate;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  orderId: string | null;
  createdAt: ISODate;
}

export interface SystemSettings {
  bkashNumber: string;
  nagadNumber: string;
  maintenanceMode: boolean;
  notificationsEnabled: boolean;
  serviceChargeEnabled: boolean;
  serviceChargeAmount: number;
  updatedAt: ISODate;
}

// ---------------------------------------------------------------------------
// Convenience labels and helpers shared across the UI.
// ---------------------------------------------------------------------------

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending_payment: "Pending Payment",
  payment_submitted: "Payment Submitted",
  payment_approved: "Payment Approved",
  preparing: "Preparing",
  ready: "Ready for Pickup",
  collected: "Collected",
  payment_rejected: "Payment Rejected",
  cancelled: "Cancelled",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: "Pending",
  submitted: "Submitted",
  approved: "Approved",
  rejected: "Rejected",
};

export const ROLE_HOME: Record<UserRole, string> = {
  customer: "/cafeterias",
  manager: "/manager",
  kitchen: "/kitchen",
  superAdmin: "/admin",
};
