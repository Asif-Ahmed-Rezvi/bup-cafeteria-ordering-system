import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ISODate, OrderStatus, PaymentStatus } from "@/lib/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Bangladeshi Taka formatting.
export function formatCurrency(amount: number): string {
  return `৳${Number(amount || 0).toFixed(2)}`;
}

// Parse an API timestamp (ISO string) or Date into a Date, or null.
export function toDate(value?: ISODate | Date | null): Date | null {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatDate(value?: ISODate | Date | null): string {
  const d = toDate(value);
  if (!d) return "—";
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ---------------------------------------------------------------------------
// Validation helpers (shared between forms and services).
// ---------------------------------------------------------------------------

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

// Bangladeshi mobile: 11 digits starting 01, optionally +880.
export function isValidBdPhone(phone: string): boolean {
  const p = phone.replace(/[\s-]/g, "");
  return /^(?:\+8801|01)\d{9}$/.test(p);
}

export function isValidTransactionId(trx: string): boolean {
  // bKash/Nagad TrxIDs are alphanumeric, typically 8-12 chars.
  return /^[A-Za-z0-9]{6,20}$/.test(trx.trim());
}

// ---------------------------------------------------------------------------
// Order helpers.
// ---------------------------------------------------------------------------

// Pickup token: CAFETERIA_CODE-6_RANDOM_DIGITS, e.g. MC-529184.
export function generatePickupToken(cafeteriaCode: string): string {
  const digits = Math.floor(100000 + Math.random() * 900000).toString();
  return `${cafeteriaCode.toUpperCase()}-${digits}`;
}

// Human-friendly order number, e.g. ORD-7F3K9A.
export function generateOrderNumber(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++) {
    s += chars[Math.floor(Math.random() * chars.length)];
  }
  return `ORD-${s}`;
}

export const STATUS_COLORS: Record<OrderStatus, string> = {
  pending_payment: "bg-amber-100 text-amber-800 border-amber-200",
  payment_submitted: "bg-blue-100 text-blue-800 border-blue-200",
  payment_approved: "bg-emerald-100 text-emerald-800 border-emerald-200",
  preparing: "bg-indigo-100 text-indigo-800 border-indigo-200",
  ready: "bg-teal-100 text-teal-800 border-teal-200",
  collected: "bg-gray-100 text-gray-700 border-gray-200",
  payment_rejected: "bg-red-100 text-red-800 border-red-200",
  cancelled: "bg-gray-100 text-gray-500 border-gray-200",
};

export const PAYMENT_STATUS_COLORS: Record<PaymentStatus, string> = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  submitted: "bg-blue-100 text-blue-800 border-blue-200",
  approved: "bg-emerald-100 text-emerald-800 border-emerald-200",
  rejected: "bg-red-100 text-red-800 border-red-200",
};

// Turn any thrown value into a user-friendly message. API helpers throw Error
// instances whose message is the server-provided reason.
export function errorMessage(err: unknown): string {
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === "string" && err) return err;
  return "Something went wrong. Please try again.";
}
