import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';

export interface CustomerTransaction {
  id: string;
  user_id: string;
  transaction_type: 'credit' | 'debit' | 'refund' | 'purchase';
  amount: number;
  description: string | null;
  reference_id: string | null;
  balance_after: number;
  created_at: string;
}

export const useCustomerTransactions = () => {
  const [transactions, setTransactions] = useState<CustomerTransaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const fetchTransactions = async () => {
    if (!user) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const { data, error: fetchError } = await supabase
        .from('customer_transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (fetchError) {
        throw fetchError;
      }
      
      setTransactions((data || []) as CustomerTransaction[]);
    } catch (err) {
      console.error('Error fetching transactions:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch transactions');
    } finally {
      setLoading(false);
    }
  };

  const addTransaction = async (
    type: 'credit' | 'debit' | 'refund' | 'purchase',
    amount: number,
    description?: string,
    referenceId?: string
  ) => {
    if (!user) throw new Error('User not authenticated');

    // Get current balance
    const { data: profile } = await supabase
      .from('profiles')
      .select('balance')
      .eq('id', user.id)
      .single();

    const currentBalance = profile?.balance || 0;
    const balanceChange = type === 'credit' || type === 'refund' ? amount : -amount;
    const newBalance = currentBalance + balanceChange;

    const { data, error } = await supabase
      .from('customer_transactions')
      .insert({
        user_id: user.id,
        transaction_type: type,
        amount,
        description,
        reference_id: referenceId,
        balance_after: newBalance,
      })
      .select()
      .single();

    if (error) throw error;
    
    setTransactions(prev => [data as CustomerTransaction, ...prev]);
    return data;
  };

  useEffect(() => {
    fetchTransactions();
  }, [user]);

  return {
    transactions,
    loading,
    error,
    addTransaction,
    refetch: fetchTransactions,
  };
};