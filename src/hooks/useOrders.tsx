import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { toast } from '@/hooks/use-toast';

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

export interface CreateOrderInput {
  items: Array<{
    name: string;
    price: number;
    quantity: number;
    image?: string;
    product_id?: string;
    vendor_id?: string | null;
  }>;
  subtotal: number;
  delivery_fee?: number;
  total_amount: number;
  payment_method: string;
  shipping_info: any;
}

/**
 * Single source of truth for all order operations.
 * Uses create_order_atomic DB function for race-condition-free ordering.
 */
export const useOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const fetchOrders = useCallback(async () => {
    if (!user) {
      setOrders([]);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const { data, error: fetchErr } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (fetchErr) throw fetchErr;
      setOrders(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  }, [user]);

  const getOrderByNumber = useCallback(async (orderNumber: string): Promise<Order | null> => {
    if (!user) throw new Error('You must be signed in to track orders');

    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('order_number', orderNumber)
      .maybeSingle();
    if (error) throw error;
    return data;
  }, [user]);

  /**
   * Atomic order creation via DB function.
   * Row-locks products, validates stock, inserts order + order_items, decrements stock.
   * Full rollback on any failure — no overselling possible.
   */
  const createOrder = async (input: CreateOrderInput): Promise<Order> => {
    if (!user) throw new Error('You must be signed in to place an order');

    // Call atomic DB function
    const { data, error: rpcError } = await supabase.rpc('create_order_atomic' as any, {
      p_user_id: user.id,
      p_items: input.items,
      p_payment_method: input.payment_method,
      p_shipping_info: input.shipping_info,
      p_subtotal: input.subtotal,
      p_delivery_fee: input.delivery_fee || 0,
    });

    if (rpcError) {
      console.error('Atomic order creation failed:', rpcError);
      throw new Error(rpcError.message || 'Failed to create order');
    }

    const orderResult = data as any;
    const orderNumber = orderResult.order_number;
    const orderId = orderResult.id;

    // Record transaction (non-blocking)
    try {
      await supabase.from('customer_transactions').insert([{
        user_id: user.id,
        transaction_type: 'purchase',
        type: 'purchase',
        amount: input.total_amount,
        description: `Order #${orderNumber}`,
        reference_id: orderId,
        order_id: orderId,
        balance_after: 0,
      }]);
    } catch (txErr) {
      console.error('Transaction record failed (non-blocking):', txErr);
    }

    // Fire in-app notifications (non-blocking)
    try {
      await supabase.rpc('notify_order_placed' as any, {
        p_order_id: orderId,
        p_order_number: orderNumber,
        p_user_id: user.id,
        p_items: input.items,
      });
    } catch { /* non-blocking */ }

    // Send email (non-blocking)
    try {
      if (input.shipping_info?.email) {
        await supabase.functions.invoke('send-order-notification', {
          body: {
            orderId,
            newStatus: 'confirmed',
            customerEmail: input.shipping_info.email,
            customerPhone: input.shipping_info.phone,
            customerName: input.shipping_info.name,
            isNewOrder: true,
          },
        });
      }
    } catch { /* non-blocking */ }

    // Fetch the full order for local state
    const { data: fullOrder } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (fullOrder) {
      setOrders(prev => [fullOrder as Order, ...prev]);
      return fullOrder as Order;
    }

    // Fallback: return minimal order object
    return {
      id: orderId,
      user_id: user.id,
      order_number: orderNumber,
      status: 'pending',
      items: input.items,
      subtotal: input.subtotal,
      delivery_fee: input.delivery_fee || 0,
      total_amount: orderResult.total_amount,
      payment_method: input.payment_method,
      shipping_info: input.shipping_info,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as Order;
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    const { error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId);
    if (error) throw error;
    await fetchOrders();
  };

  // Real-time subscription
  useEffect(() => {
    fetchOrders();
    if (!user) return;

    const channel = supabase
      .channel('orders-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders', filter: `user_id=eq.${user.id}` },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setOrders(prev => {
              if (prev.some(o => o.id === (payload.new as Order).id)) return prev;
              return [payload.new as Order, ...prev];
            });
          } else if (payload.eventType === 'UPDATE') {
            setOrders(prev => prev.map(o => o.id === payload.new.id ? (payload.new as Order) : o));
          } else if (payload.eventType === 'DELETE') {
            setOrders(prev => prev.filter(o => o.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user]);

  return { orders, loading, error, fetchOrders, createOrder, updateOrderStatus, getOrderByNumber };
};
