import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export interface OrderWithTimeline {
  id: string;
  order_number: string;
  user_id: string;
  status: string;
  subtotal: number;
  delivery_fee: number;
  total_amount: number;
  payment_method: string;
  shipping_info: any;
  items: any;
  created_at: string;
  updated_at: string;
  order_timeline?: any[];
  order_notes?: any[];
}

export const useOrdersLifecycle = () => {
  const [orders, setOrders] = useState<OrderWithTimeline[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          order_timeline (
            id,
            status,
            notes,
            created_at
          ),
          order_notes (
            id,
            note,
            is_internal,
            created_at
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (error: any) {
      console.error('Error fetching orders:', error);
      toast({ title: 'Error', description: 'Failed to load orders', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();

    // Set up realtime subscription
    const channel = supabase
      .channel('orders-admin')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'orders' },
        () => fetchOrders()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchOrders]);

  const stats = useMemo(() => {
    return {
      total: orders.length,
      pending: orders.filter(o => o.status === 'pending').length,
      processing: orders.filter(o => o.status === 'processing').length,
      shipped: orders.filter(o => o.status === 'shipped').length,
      delivered: orders.filter(o => o.status === 'delivered').length,
      cancelled: orders.filter(o => o.status === 'cancelled').length,
      totalRevenue: orders
        .filter(o => o.status === 'delivered')
        .reduce((sum, o) => sum + o.total_amount, 0),
    };
  }, [orders]);

  const updateStatus = async (orderId: string, newStatus: string, notes?: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ 
          status: newStatus, 
          updated_at: new Date().toISOString() 
        })
        .eq('id', orderId);

      if (error) throw error;

      // Log audit event
      await supabase.rpc('log_audit_event', {
        p_action: 'order_status_update',
        p_entity_type: 'order',
        p_entity_id: orderId,
        p_new_values: { status: newStatus, notes },
      });

      toast({ title: 'Order status updated' });
      fetchOrders();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const addNote = async (orderId: string, note: string, isInternal = true) => {
    try {
      const { error } = await supabase
        .from('order_notes')
        .insert([{
          order_id: orderId,
          note,
          is_internal: isInternal,
        }]);

      if (error) throw error;
      toast({ title: 'Note added' });
      fetchOrders();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  return {
    orders,
    stats,
    loading,
    updateStatus,
    addNote,
    refetch: fetchOrders,
  };
};
