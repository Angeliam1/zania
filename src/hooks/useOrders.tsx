import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { useStockSync } from './useStockSync';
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
 * Every checkout path MUST use createOrder from this hook.
 */
export const useOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const { updateStockForOrder, checkStockAvailability } = useStockSync();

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

    // RLS ensures only the order owner (or admin/vendor) can see it
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('order_number', orderNumber)
      .maybeSingle();
    if (error) throw error;
    return data;
  }, [user]);

  /**
   * THE single order creation function.
   * All checkout flows must call this.
   */
  const createOrder = async (input: CreateOrderInput): Promise<Order> => {
    if (!user) throw new Error('You must be signed in to place an order');

    const orderNumber = `ZN-${Date.now()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

    // Check stock availability
    const stockItems = input.items
      .filter(item => item.product_id)
      .map(item => ({ id: item.product_id!, quantity: item.quantity }));

    if (stockItems.length > 0) {
      const stockCheck = await checkStockAvailability(stockItems);
      if (!stockCheck.allAvailable) {
        const reasons = stockCheck.unavailableItems
          .map((i: any) => `${i.name || 'Product'}: ${i.reason}`)
          .join(', ');
        throw new Error(`Some items are out of stock: ${reasons}`);
      }
    }

    // Insert order into database
    const { data: dbOrder, error: dbError } = await supabase
      .from('orders')
      .insert({
        order_number: orderNumber,
        status: 'pending',
        items: input.items as any,
        subtotal: input.subtotal,
        delivery_fee: input.delivery_fee || 0,
        total_amount: input.total_amount,
        payment_method: input.payment_method,
        shipping_info: input.shipping_info as any,
        user_id: user.id,
      })
      .select()
      .single();

    if (dbError) {
      console.error('Order DB insert failed:', dbError);
      throw new Error(dbError.message || 'Failed to save order');
    }

    // Deduct stock (non-blocking)
    if (stockItems.length > 0) {
      try {
        await updateStockForOrder(stockItems);
      } catch (stockErr) {
        console.error('Stock deduction failed (non-blocking):', stockErr);
      }
    }

    // Record transaction (non-blocking)
    try {
      await supabase.from('customer_transactions').insert({
        user_id: user.id,
        transaction_type: 'purchase',
        type: 'purchase',
        amount: input.total_amount,
        description: `Order #${orderNumber}`,
        reference_id: dbOrder.id,
        order_id: dbOrder.id,
        balance_after: 0,
      });
    } catch (txErr) {
      console.error('Transaction record failed (non-blocking):', txErr);
    }

    // Fire in-app notifications via DB function (non-blocking)
    try {
        await supabase.rpc('notify_order_placed' as any, {
          p_order_id: dbOrder.id,
          p_order_number: orderNumber,
          p_user_id: user.id,
          p_items: input.items,
        });
    } catch { /* non-blocking */ }

    // Send email via edge function (non-blocking)
    try {
      if (input.shipping_info?.email) {
        await supabase.functions.invoke('send-order-notification', {
          body: {
            orderId: dbOrder.id,
            newStatus: 'confirmed',
            customerEmail: input.shipping_info.email,
            customerPhone: input.shipping_info.phone,
            customerName: input.shipping_info.name,
            isNewOrder: true,
          },
        });
      }
    } catch { /* non-blocking */ }

    // Refresh local state
    setOrders(prev => [dbOrder as Order, ...prev]);

    return dbOrder as Order;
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
