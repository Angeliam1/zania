import { format } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import emailjs from '@emailjs/browser';

// ═══════════════════════════════════════════════════════════════════════════
// Receipt Number Generation
// ═══════════════════════════════════════════════════════════════════════════
export const generateReceiptNumber = (): string => {
  const date = format(new Date(), 'yyyyMMdd');
  const seq = String(Math.floor(Math.random() * 9999) + 1).padStart(4, '0');
  return `DD-${date}-${seq}`;
};

// ═══════════════════════════════════════════════════════════════════════════
// Receipt Data Types
// ═══════════════════════════════════════════════════════════════════════════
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
  taxRate?: number;
  total: number;
  // Tax invoice fields
  invoiceType?: 'receipt' | 'tax_invoice' | 'refund';
  businessName?: string;
  businessTaxId?: string;
  vatNumber?: string;
}

export const buildReceiptData = (order: any, options?: { invoiceType?: ReceiptData['invoiceType']; taxRate?: number }): ReceiptData => {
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
  const taxRate = options?.taxRate || 0;
  const tax = order.tax || (taxRate > 0 ? Math.round((subtotal - discount) * taxRate / 100) : 0);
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
    taxRate,
    total,
    invoiceType: options?.invoiceType || 'receipt',
  };
};

// ═══════════════════════════════════════════════════════════════════════════
// Save Receipt to Database
// ═══════════════════════════════════════════════════════════════════════════
export const saveReceiptToDatabase = async (orderId: string, receiptData: ReceiptData): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('receipts')
      .upsert({
        order_id: orderId,
        receipt_number: receiptData.receiptNumber,
        receipt_data: receiptData as any,
      }, { onConflict: 'order_id' });

    if (error) {
      console.error('Failed to save receipt:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Error saving receipt:', err);
    return false;
  }
};

// ═══════════════════════════════════════════════════════════════════════════
// Fetch Receipt from Database
// ═══════════════════════════════════════════════════════════════════════════
export const fetchReceiptByOrderId = async (orderId: string): Promise<ReceiptData | null> => {
  try {
    const { data, error } = await supabase
      .from('receipts')
      .select('*')
      .eq('order_id', orderId)
      .maybeSingle();

    if (error || !data) return null;
    return data.receipt_data as unknown as ReceiptData;
  } catch {
    return null;
  }
};

// ═══════════════════════════════════════════════════════════════════════════
// Email Receipt to Customer
// ═══════════════════════════════════════════════════════════════════════════
const EMAILJS_SERVICE_ID = 'service_gf2zmnc';
const EMAILJS_RECEIPT_TEMPLATE_ID = 'template_62axojv';
const EMAILJS_PUBLIC_KEY = 'LB7a0btRwu0YdwykU';

export const sendReceiptEmail = async (receiptData: ReceiptData, recipientEmail?: string): Promise<boolean> => {
  const email = recipientEmail || receiptData.customer.email;
  if (!email) {
    console.warn('No email address to send receipt to');
    return false;
  }

  const itemsText = receiptData.items
    .map(item => `• ${item.name} x${item.quantity} — KSh ${item.subtotal.toLocaleString()}`)
    .join('\n');

  try {
    await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_RECEIPT_TEMPLATE_ID,
      {
        email: email,
        order_id: receiptData.orderNumber,
        customer_name: receiptData.customer.name,
        customer_phone: receiptData.customer.phone,
        customer_email: email,
        orders: receiptData.items.map(item => ({
          name: item.name,
          quantity: item.quantity,
          price: `KSh ${item.subtotal.toLocaleString()}`
        })),
        total: `KSh ${receiptData.total.toLocaleString()}`,
        address: [receiptData.customer.address, receiptData.customer.city, receiptData.customer.county].filter(Boolean).join(', ') || 'N/A',
        payment_method: receiptData.paymentMethod,
        receipt_number: receiptData.receiptNumber,
        tracking_url: `${window.location.origin}/track-order?order=${receiptData.orderNumber}`,
      },
      EMAILJS_PUBLIC_KEY
    );
    console.log('Receipt email sent to', email);
    return true;
  } catch (error) {
    console.error('Failed to send receipt email:', error);
    return false;
  }
};
