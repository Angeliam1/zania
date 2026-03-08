import emailjs from '@emailjs/browser';

// ═══════════════════════════════════════════════════════════════════════════
// EmailJS Configuration — Update these with your values from emailjs.com
// ═══════════════════════════════════════════════════════════════════════════
const EMAILJS_SERVICE_ID = 'YOUR_SERVICE_ID';   // e.g. 'service_abc123'
const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID'; // e.g. 'template_xyz789'
const EMAILJS_PUBLIC_KEY = 'YOUR_PUBLIC_KEY';   // e.g. 'AbCdEfGhIjKlMnOpQr'

// Shop owner's email — where order notifications are sent
const SHOP_OWNER_EMAIL = 'michaelmwangi2@gmail.com';

interface OrderEmailData {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  items: Array<{ name: string; quantity: number; price: number }>;
  totalAmount: number;
  deliveryAddress: string;
  paymentMethod: string;
}

export const sendOrderNotificationEmail = async (data: OrderEmailData): Promise<boolean> => {
  // Skip if credentials not configured
  if (EMAILJS_SERVICE_ID === 'YOUR_SERVICE_ID' || 
      EMAILJS_TEMPLATE_ID === 'YOUR_TEMPLATE_ID' ||
      EMAILJS_PUBLIC_KEY === 'YOUR_PUBLIC_KEY') {
    console.warn('EmailJS not configured — skipping email notification');
    return false;
  }

  const paymentLabels: Record<string, string> = {
    mpesa: 'M-Pesa',
    card: 'Card Payment',
    bank: 'Bank Transfer',
    cod: 'Cash on Delivery',
  };

  const itemsList = data.items
    .map(item => `• ${item.name} × ${item.quantity} — KSh ${(item.price * item.quantity).toLocaleString()}`)
    .join('\n');

  try {
    await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      {
        to_email: SHOP_OWNER_EMAIL,
        order_number: data.orderNumber,
        customer_name: data.customerName,
        customer_phone: data.customerPhone,
        customer_email: data.customerEmail || 'Not provided',
        items_list: itemsList,
        total: `KSh ${data.totalAmount.toLocaleString()}`,
        address: data.deliveryAddress,
        payment_method: paymentLabels[data.paymentMethod] || data.paymentMethod,
      },
      EMAILJS_PUBLIC_KEY
    );

    console.log('Order notification email sent successfully');
    return true;
  } catch (error) {
    console.error('Failed to send order notification email:', error);
    return false;
  }
};
