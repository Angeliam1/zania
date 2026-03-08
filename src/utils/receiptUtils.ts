import { format } from 'date-fns';

let receiptCounter = 0;

export const generateReceiptNumber = (): string => {
  const date = format(new Date(), 'yyyyMMdd');
  receiptCounter++;
  const seq = String(receiptCounter).padStart(4, '0');
  return `DD-${date}-${seq}`;
};

export interface ReceiptData {
  receiptNumber: string;
  orderNumber: string;
  orderDate: string;
  paymentMethod: string;
  orderStatus: string;
  customer: {
    name: string;
    email?: string;
    phone: string;
    address?: string;
    city?: string;
    county?: string;
  };
  items: Array<{
    name: string;
    variant?: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }>;
  subtotal: number;
  discount: number;
  shippingFee: number;
  tax: number;
  total: number;
}

export const buildReceiptData = (order: any): ReceiptData => {
  const shipping = order.shipping_info || {};
  const items = (Array.isArray(order.items) ? order.items : []).map((item: any) => {
    const name = item.name || item.product?.name || 'Unknown';
    const price = item.price || item.product?.price || 0;
    const qty = item.quantity || 1;
    return {
      name,
      variant: item.variant || undefined,
      quantity: qty,
      unitPrice: price,
      subtotal: price * qty,
    };
  });

  const subtotal = order.subtotal || items.reduce((s: number, i: any) => s + i.subtotal, 0);
  const discount = order.discount || 0;
  const shippingFee = order.delivery_fee || 0;
  const tax = order.tax || 0;
  const total = order.total_amount || subtotal - discount + shippingFee + tax;

  return {
    receiptNumber: order.receipt_number || generateReceiptNumber(),
    orderNumber: order.order_number || order.id || '',
    orderDate: order.created_at || new Date().toISOString(),
    paymentMethod: order.payment_method || 'N/A',
    orderStatus: order.status || 'pending',
    customer: {
      name: shipping.name || 'Guest',
      email: shipping.email || undefined,
      phone: shipping.phone || '',
      address: shipping.address || undefined,
      city: shipping.city || undefined,
      county: shipping.county || undefined,
    },
    items,
    subtotal,
    discount,
    shippingFee,
    tax,
    total,
  };
};
