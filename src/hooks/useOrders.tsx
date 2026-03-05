import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { useEmailNotifications } from './useEmailNotifications';
import { useStockSync } from './useStockSync';

export interface Order {
  id: string;
  user_id: string;
  order_number: string;
  status: string;
  items: any;
  subtotal: number;
  delivery_fee: number;
  total_amount: number;
  payment_method: string;
  shipping_info: any;
  created_at: string;
  updated_at: string;
}

export const useOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const { sendOrderNotification } = useEmailNotifications();
  const { updateStockForOrder, checkStockAvailability } = useStockSync();

  const fetchOrders = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const getOrderByNumber = async (orderNumber: string) => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('order_number', orderNumber)
        .maybeSingle();

      if (error) throw error;
      return data;
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to fetch order');
    }
  };

  const createOrder = async (orderData: {
    items: any;
    subtotal: number;
    delivery_fee?: number;
    total_amount: number;
    payment_method: string;
    shipping_info: any;
  }, overrideUserId?: string) => {
    const userId = overrideUserId || user?.id;
    if (!userId) throw new Error('Please log in or create an account to place your order');

    // Generate order number
    const orderNumber = `DD-${Date.now()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

    try {
      // Check stock availability before creating order
      const stockItems = orderData.items.map((item: any) => ({
        id: item.product?.id || item.id,
        quantity: item.quantity
      }));
      
      const stockCheck = await checkStockAvailability(stockItems);
      if (!stockCheck.allAvailable) {
        const unavailableNames = stockCheck.unavailableItems
          .map((item: any) => `${item.name || 'Product'}: ${item.reason}`)
          .join(', ');
        throw new Error(`Some items are out of stock: ${unavailableNames}`);
      }

      const { data, error } = await supabase
        .from('orders')
        .insert({
          user_id: userId,
          order_number: orderNumber,
          status: 'pending',
          subtotal: orderData.subtotal,
          delivery_fee: orderData.delivery_fee || 0,
          total_amount: orderData.total_amount,
          payment_method: orderData.payment_method,
          shipping_info: orderData.shipping_info,
          items: orderData.items,
        })
        .select()
        .single();

      if (error) {
        console.error('Order creation error:', error);
        throw error;
      }
      
      console.log('Order created successfully:', data);

      // Update stock quantities after successful order creation
      try {
        await updateStockForOrder(stockItems);
        console.log('Stock updated successfully');
      } catch (stockError) {
        console.error('Failed to update stock:', stockError);
        // Don't throw - order succeeded, stock update is secondary
      }
      
      // Send email notification to customer
      try {
        await sendOrderNotification({
          customerEmail: orderData.shipping_info.email,
          customerName: orderData.shipping_info.name,
          orderNumber: orderNumber,
          orderStatus: 'confirmed',
          orderItems: orderData.items.map((item: any) => ({
            name: item.name,
            quantity: item.quantity,
            price: item.price
          })),
          totalAmount: orderData.total_amount,
          shippingAddress: `${orderData.shipping_info.address}, ${orderData.shipping_info.city}, ${orderData.shipping_info.county}`,
          estimatedDelivery: 'Within 2-3 business days'
        });
      } catch (notificationError) {
        console.error('Failed to send email notification:', notificationError);
        // Don't throw - order creation succeeded, notification is secondary
      }

      // Send legacy notification to admin
      try {
        await supabase.functions.invoke('send-order-notification', {
          body: {
            orderId: data.id,
            newStatus: 'confirmed',
            customerEmail: orderData.shipping_info.email,
            customerPhone: orderData.shipping_info.phone,
            customerName: orderData.shipping_info.name,
            isNewOrder: true
          }
        });
      } catch (adminNotificationError) {
        console.error('Failed to send admin notification:', adminNotificationError);
      }
      
      // Refresh orders
      await fetchOrders();
      return data;
    } catch (error) {
      console.error('Failed to create order:', error);
      throw error;
    }
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    const { error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId);

    if (error) throw error;
    await fetchOrders();
  };

  // Real-time subscription for order updates
  useEffect(() => {
    fetchOrders();

    if (!user) return;

    // Subscribe to real-time order updates
    const channel = supabase
      .channel('orders-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          console.log('Order update received:', payload);
          
          if (payload.eventType === 'INSERT') {
            setOrders((prev) => [payload.new as Order, ...prev]);
          } else if (payload.eventType === 'UPDATE') {
            setOrders((prev) =>
              prev.map((order) =>
                order.id === payload.new.id ? (payload.new as Order) : order
              )
            );
          } else if (payload.eventType === 'DELETE') {
            setOrders((prev) =>
              prev.filter((order) => order.id !== payload.old.id)
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  return {
    orders,
    loading,
    error,
    fetchOrders,
    createOrder,
    updateOrderStatus,
    getOrderByNumber,
  };
};