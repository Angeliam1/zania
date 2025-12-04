import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface IconGridItem {
  id: string;
  label: string;
  icon_name: string | null;
  icon_color: string | null;
  bg_color: string | null;
  link_url: string | null;
  display_order: number | null;
  is_active: boolean | null;
}

export const useIconGrid = () => {
  const [items, setItems] = useState<IconGridItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchItems = async () => {
    try {
      const { data, error } = await supabase
        .from('icon_grid')
        .select('*')
        .eq('is_active', true)
        .order('display_order');

      if (error) throw error;
      setItems(data || []);
    } catch (error) {
      console.error('Error fetching icon grid:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  return { items, loading, refetch: fetchItems };
};

export const useAdminIconGrid = () => {
  const [items, setItems] = useState<IconGridItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchItems = async () => {
    try {
      const { data, error } = await supabase
        .from('icon_grid')
        .select('*')
        .order('display_order');

      if (error) throw error;
      setItems(data || []);
    } catch (error) {
      console.error('Error fetching icon grid:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateItem = async (id: string, updates: Partial<IconGridItem>) => {
    const { error } = await supabase.from('icon_grid').update(updates).eq('id', id);
    if (error) throw error;
    await fetchItems();
  };

  const createItem = async (item: { label: string; icon_name?: string; icon_color?: string; bg_color?: string; link_url?: string; display_order?: number }) => {
    const { error } = await supabase.from('icon_grid').insert([item]);
    if (error) throw error;
    await fetchItems();
  };

  const deleteItem = async (id: string) => {
    const { error } = await supabase.from('icon_grid').delete().eq('id', id);
    if (error) throw error;
    await fetchItems();
  };

  useEffect(() => {
    fetchItems();
  }, []);

  return { items, loading, updateItem, createItem, deleteItem, refetch: fetchItems };
};
