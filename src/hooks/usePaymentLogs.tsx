import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export interface PaymentLog {
  id: string;
  order_id: string | null;
  payment_method: string;
  transaction_id: string | null;
  amount: number;
  status: string;
  provider_response: any;
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

export const usePaymentLogs = () => {
  const [payments, setPayments] = useState<PaymentLog[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('payment_logs')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPayments(data || []);
    } catch (error: any) {
      console.error('Error fetching payment logs:', error);
      toast({ title: 'Error', description: 'Failed to load payments', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const stats = useMemo(() => {
    const successful = payments.filter(p => p.status === 'success');
    const failed = payments.filter(p => p.status === 'failed');
    const pending = payments.filter(p => p.status === 'pending');
    const refunded = payments.filter(p => p.status === 'refunded');

    return {
      total: payments.length,
      successful: successful.length,
      failed: failed.length,
      pending: pending.length,
      refunded: refunded.length,
      totalVolume: successful.reduce((sum, p) => sum + p.amount, 0),
    };
  }, [payments]);

  const retryPayment = async (paymentId: string) => {
    try {
      // In a real implementation, this would trigger a retry with the payment provider
      const { error } = await supabase
        .from('payment_logs')
        .update({ status: 'pending', updated_at: new Date().toISOString() })
        .eq('id', paymentId);

      if (error) throw error;
      toast({ title: 'Payment retry initiated' });
      fetchPayments();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const markAsPaid = async (paymentId: string) => {
    try {
      const { error } = await supabase
        .from('payment_logs')
        .update({ 
          status: 'success', 
          updated_at: new Date().toISOString() 
        })
        .eq('id', paymentId);

      if (error) throw error;

      // Log audit event
      await supabase.rpc('log_audit_event', {
        p_action: 'manual_payment_confirmation',
        p_entity_type: 'payment',
        p_entity_id: paymentId,
      });

      toast({ title: 'Payment marked as successful' });
      fetchPayments();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const refundPayment = async (paymentId: string) => {
    try {
      const { error } = await supabase
        .from('payment_logs')
        .update({ 
          status: 'refunded', 
          updated_at: new Date().toISOString() 
        })
        .eq('id', paymentId);

      if (error) throw error;

      await supabase.rpc('log_audit_event', {
        p_action: 'payment_refund',
        p_entity_type: 'payment',
        p_entity_id: paymentId,
      });

      toast({ title: 'Payment refunded' });
      fetchPayments();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  return {
    payments,
    stats,
    loading,
    retryPayment,
    markAsPaid,
    refundPayment,
    refetch: fetchPayments,
  };
};
