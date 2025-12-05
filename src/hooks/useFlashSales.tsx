import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface FlashSale {
  id: string;
  title: string | null;
  end_time: string;
  is_active: boolean | null;
}

export const useFlashSales = () => {
  const [flashSale, setFlashSale] = useState<FlashSale | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchFlashSale = async () => {
    try {
      const { data, error } = await supabase
        .from('flash_sales')
        .select('*')
        .eq('is_active', true)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      setFlashSale(data);
    } catch (error) {
      console.error('Error fetching flash sale:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFlashSale();

    // Subscribe to realtime changes
    const channel = supabase
      .channel('flash-sales-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'flash_sales'
      }, () => {
        fetchFlashSale();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return { flashSale, loading, refetch: fetchFlashSale };
};

export const useAdminFlashSales = () => {
  const [flashSales, setFlashSales] = useState<FlashSale[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFlashSales = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('flash_sales')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setFlashSales(data || []);
    } catch (error) {
      console.error('Error fetching flash sales:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateFlashSale = async (id: string, updates: Partial<FlashSale>) => {
    const { error } = await supabase.from('flash_sales').update(updates).eq('id', id);
    if (error) throw error;
    await fetchFlashSales();
  };

  const createFlashSale = async (flashSale: { end_time: string; title?: string }) => {
    const { error } = await supabase.from('flash_sales').insert([flashSale]);
    if (error) throw error;
    await fetchFlashSales();
  };

  const deleteFlashSale = async (id: string) => {
    const { error } = await supabase.from('flash_sales').delete().eq('id', id);
    if (error) throw error;
    await fetchFlashSales();
  };

  useEffect(() => {
    fetchFlashSales();
  }, []);

  return { flashSales, loading, updateFlashSale, createFlashSale, deleteFlashSale, refetch: fetchFlashSales };
};
