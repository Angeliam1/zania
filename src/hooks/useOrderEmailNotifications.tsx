import { supabase } from '@/integrations/supabase/client';

/**
 * Sends transactional email notification when order status changes.
 * Calls the send-order-notification edge function with the new email format.
 */
export const sendOrderStatusEmail = async ({
  customerEmail,
  customerName,
  orderNumber,
  orderStatus,
  orderItems,
  totalAmount,
  shippingAddress,
  estimatedDelivery,
}: {
  customerEmail: string;
  customerName: string;
  orderNumber: string;
  orderStatus: string;
  orderItems: Array<{ name: string; quantity: number; price: number }>;
  totalAmount: number;
  shippingAddress: string;
  estimatedDelivery?: string;
}) => {
  if (!customerEmail) return;

  try {
    const { error } = await supabase.functions.invoke('send-order-notification', {
      body: {
        customerEmail,
        customerName,
        orderNumber,
        orderStatus,
        orderItems,
        totalAmount,
        shippingAddress,
        estimatedDelivery,
      },
    });

    if (error) {
      console.error('Failed to send order email:', error);
    }
  } catch (err) {
    console.error('Order email error:', err);
  }
};
