/**
 * Centralized validation functions for Zania marketplace.
 * Apply BEFORE creating orders, sending emails/SMS, or updating vendor data.
 */

/** Validate email format */
export const isValidEmail = (email: string): boolean => {
  if (!email || typeof email !== 'string') return false;
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email.trim()) && email.length <= 255;
};

/** Validate Kenya phone number (+254... or 07... or 01...) */
export const isValidKenyaPhone = (phone: string): boolean => {
  if (!phone || typeof phone !== 'string') return false;
  const cleaned = phone.replace(/[\s\-()]/g, '');
  // +254XXXXXXXXX or 254XXXXXXXXX or 07XXXXXXXX or 01XXXXXXXX
  return /^(\+?254|0)[17]\d{8}$/.test(cleaned);
};

/** Format phone to 254XXXXXXXXX for M-Pesa */
export const formatKenyaPhone = (phone: string): string => {
  const cleaned = phone.replace(/[\s\-()]/g, '');
  if (cleaned.startsWith('+254')) return cleaned.slice(1);
  if (cleaned.startsWith('254')) return cleaned;
  if (cleaned.startsWith('0')) return '254' + cleaned.slice(1);
  return cleaned;
};

/** Validate positive currency amount */
export const isValidCurrency = (amount: unknown): boolean => {
  if (typeof amount !== 'number') return false;
  return amount > 0 && isFinite(amount) && amount <= 10_000_000; // max 10M KES
};

/** Validate commission rate 0-100 */
export const isValidCommissionRate = (rate: unknown): boolean => {
  if (typeof rate !== 'number') return false;
  return rate >= 0 && rate <= 100;
};

/** Validate order items array */
export const validateOrderItems = (items: unknown): { valid: boolean; error?: string } => {
  if (!Array.isArray(items) || items.length === 0) {
    return { valid: false, error: 'Order must have at least one item' };
  }
  for (const item of items) {
    if (!item.product_id) return { valid: false, error: 'Each item must have a product_id' };
    if (!item.quantity || item.quantity < 1) return { valid: false, error: 'Each item must have quantity >= 1' };
    if (!item.price || item.price <= 0) return { valid: false, error: 'Each item must have a positive price' };
  }
  return { valid: true };
};

/** Sanitize string input (trim, limit length) */
export const sanitizeString = (input: string, maxLength = 500): string => {
  if (typeof input !== 'string') return '';
  return input.trim().slice(0, maxLength);
};

/** Validate product name */
export const isValidProductName = (name: string): boolean => {
  return typeof name === 'string' && name.trim().length >= 2 && name.trim().length <= 200;
};

/** Validate SKU format */
export const isValidSku = (sku: string): boolean => {
  if (!sku) return true; // optional
  return /^[A-Za-z0-9\-_]{2,50}$/.test(sku);
};
