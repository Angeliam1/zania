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
  deliveryCode?: string;
  trackingUrl?: string;
}

const getEstimatedDelivery = (status: string): string | undefined => {
  switch (status) {
    case 'confirmed':
      return '2-4 business days';
    case 'processing':
      return '1-3 business days';
    case 'shipped':
      return '1-2 business days';
    case 'out_for_delivery':
      return 'Today';
    default:
      return undefined;
  }
};

export const useEmailNotifications = () => {
  const { toast } = useToast();

  const sendOrderNotification = useCallback(async (data: EmailNotificationData) => {
    try {
      // Skip if no email provided
      if (!data.customerEmail) {
        console.log('No customer email provided, skipping notification');
        return null;
      }

      // Add estimated delivery if not provided
      const enrichedData = {
        ...data,
        estimatedDelivery: data.estimatedDelivery || getEstimatedDelivery(data.orderStatus),
        trackingUrl: data.trackingUrl || `https://digital-den-launchpad.lovable.app/track-order`
      };

      console.log('Sending order notification email:', enrichedData);
      
      const { data: result, error } = await supabase.functions.invoke('send-order-notification', {
        body: enrichedData
      });

      if (error) {
        console.error('Error sending notification:', error);
        throw error;
      }

      console.log('Email notification sent successfully:', result);
      
      toast({
        title: "Email Sent",
        description: `Order ${data.orderStatus} notification sent to ${data.customerEmail}`,
      });

      return result;
    } catch (error) {
      console.error('Failed to send email notification:', error);
      
      toast({
        title: "Email Failed",
        description: "Failed to send order notification email. The order was still updated.",
        variant: "destructive",
      });
      
      throw error;
    }
  }, [toast]);

  const sendStatusChangeNotification = useCallback(async (
    order: any,
    newStatus: string,
    deliveryCode?: string
  ) => {
    if (!order) return;

    const shippingInfo = order.shipping_info || {};
    const items = Array.isArray(order.items) ? order.items : [];

    return sendOrderNotification({
      customerEmail: shippingInfo.email || '',
      customerName: shippingInfo.name || 'Customer',
      orderNumber: order.order_number,
      orderStatus: newStatus,
      orderItems: items.map((item: any) => ({
        name: item.name || item.product?.name || 'Item',
        quantity: item.quantity || 1,
        price: item.price || item.product?.price || 0
      })),
      totalAmount: order.total_amount || 0,
      shippingAddress: [
        shippingInfo.address,
        shippingInfo.city,
        shippingInfo.county
      ].filter(Boolean).join(', '),
      deliveryCode,
    });
  }, [sendOrderNotification]);

  return {
    sendOrderNotification,
    sendStatusChangeNotification,
  };
};