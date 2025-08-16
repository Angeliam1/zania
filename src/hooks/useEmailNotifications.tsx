import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface OrderItem {
  name: string;
  quantity: number;
  price: number;
}

interface EmailNotificationData {
  customerEmail: string;
  customerName: string;
  orderNumber: string;
  orderStatus: string;
  orderItems: OrderItem[];
  totalAmount: number;
  shippingAddress: string;
  estimatedDelivery?: string;
}

export const useEmailNotifications = () => {
  const { toast } = useToast();

  const sendOrderNotification = useCallback(async (data: EmailNotificationData) => {
    try {
      console.log('Sending order notification email:', data);
      
      const { data: result, error } = await supabase.functions.invoke('send-order-notification', {
        body: data
      });

      if (error) {
        console.error('Error sending notification:', error);
        throw error;
      }

      console.log('Email notification sent successfully:', result);
      
      toast({
        title: "Email Sent",
        description: `Order notification sent to ${data.customerEmail}`,
      });

      return result;
    } catch (error) {
      console.error('Failed to send email notification:', error);
      
      toast({
        title: "Email Failed",
        description: "Failed to send order notification email",
        variant: "destructive",
      });
      
      throw error;
    }
  }, [toast]);

  return {
    sendOrderNotification,
  };
};