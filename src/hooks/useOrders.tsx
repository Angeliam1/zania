import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';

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
  }) => {
    if (!user) throw new Error('User must be logged in to create order');

    // Generate order number
    const orderNumber = `DD-${Date.now()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

    const { data, error } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        order_number: orderNumber,
        subtotal: orderData.subtotal,
        delivery_fee: orderData.delivery_fee || 0,
        ...orderData,
      })
      .select()
      .single();

    if (error) throw error;
    
    // Refresh orders
    await fetchOrders();
    return data;
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    const { error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId);

    if (error) throw error;
    await fetchOrders();
  };

  useEffect(() => {
    fetchOrders();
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