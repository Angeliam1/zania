import emailjs from '@emailjs/browser';

// ═══════════════════════════════════════════════════════════════════════════
// EmailJS Configuration
// ═══════════════════════════════════════════════════════════════════════════
const EMAILJS_SERVICE_ID = 'service_gf2zmnc';
const EMAILJS_TEMPLATE_ID = 'template_62axojv';
const EMAILJS_PUBLIC_KEY = 'LB7a0btRwu0YdwykU';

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
  const paymentLabels: Record<string, string> = {
    mpesa: 'M-Pesa',
    card: 'Card Payment',
    bank: 'Bank Transfer',
    cod: 'Cash on Delivery',
  };

  // Format orders array for EmailJS template loop {{#orders}}
  const orders = data.items.map(item => ({
    name: item.name,
    quantity: item.quantity,
    price: `KSh ${(item.price * item.quantity).toLocaleString()}`
  }));

  try {
    await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      {
        email: SHOP_OWNER_EMAIL,
        order_id: data.orderNumber,
        customer_name: data.customerName,
        customer_phone: data.customerPhone,
        customer_email: data.customerEmail || 'Not provided',
        orders: orders,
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
