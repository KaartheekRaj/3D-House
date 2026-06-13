import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';

/**
 * Generate unique student ID
 * Format: STU-YYYYMMDD-XXXX
 */
export const generateStudentId = (): string => {
  const date = new Date();
  const dateStr = date
    .toISOString()
    .split('T')[0]
    .replace(/-/g, '');
  const randomStr = Math.random()
    .toString(36)
    .substring(2, 6)
    .toUpperCase();
  return `STU-${dateStr}-${randomStr}`;
};

/**
 * Generate unique receipt number
 * Format: RCP-YYYY-XXXXX
 */
export const generateReceiptNumber = (): string => {
  const year = new Date().getFullYear();
  const randomNum = Math.floor(Math.random() * 100000)
    .toString()
    .padStart(5, '0');
  return `RCP-${year}-${randomNum}`;
};

/**
 * Generate payment order ID for Razorpay
 */
export const generateOrderId = (): string => {
  return `ORD-${Date.now()}-${uuidv4().substring(0, 8)}`;
};

/**
 * Verify Razorpay signature
 */
export const verifyRazorpaySignature = (
  orderId: string,
  paymentId: string,
  signature: string,
  secret: string
): boolean => {
  const body = `${orderId}|${paymentId}`;
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(body)
    .digest('hex');
  return expectedSignature === signature;
};

/**
 * Get first day of month
 */
export const getFirstDayOfMonth = (date: Date = new Date()): Date => {
  return new Date(date.getFullYear(), date.getMonth(), 1);
};

/**
 * Get last day of month
 */
export const getLastDayOfMonth = (date: Date = new Date()): Date => {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
};

/**
 * Format currency
 */
export const formatCurrency = (amount: number, currency: string = 'INR'): string => {
  const formatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: currency,
  });
  return formatter.format(amount);
};

/**
 * Format date
 */
export const formatDate = (date: Date, format: string = 'dd-MM-yyyy'): string => {
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  };
  return new Intl.DateTimeFormat('en-IN', options).format(date);
};

/**
 * Get month name
 */
export const getMonthName = (date: Date): string => {
  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  return monthNames[date.getMonth()];
};
