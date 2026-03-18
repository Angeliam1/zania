import { supabase } from '@/integrations/supabase/client';

export const sendOrderSMS = async (phone: string, orderNumber: string, status: string) => {
  const statusMessages: Record<string, string> = {
    pending: `Hi! Your ZANIA order #${orderNumber} has been received. We're processing it now.`,
    confirmed: `Great news! Your order #${orderNumber} has been confirmed and is being prepared.`,
    processing: `Your order #${orderNumber} is being packed and prepared for shipping.`,
    shipped: `Your order #${orderNumber} has been shipped! Track it at zania.co.ke/orders`,
    delivered: `Your order #${orderNumber} has been delivered. Thank you for shopping with ZANIA! 🎉`,
    cancelled: `Your order #${orderNumber} has been cancelled. Contact us if you have questions.`,
  };

  const message = statusMessages[status] || `Your order #${orderNumber} status: ${status}. Visit zania.co.ke for details.`;

  try {
    const { data, error } = await supabase.functions.invoke('send-sms', {
      body: { phone, message },
    });

    if (error) {
      console.error('SMS send error:', error);
      return false;
    }

    console.log('SMS sent:', data);
    return true;
  } catch (err) {
    console.error('SMS error:', err);
    return false;
  }
};
