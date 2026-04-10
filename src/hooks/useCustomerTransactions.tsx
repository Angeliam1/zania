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

  // addTransaction removed - transactions are now admin/server-side only
  // to prevent users from inflating their own balances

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