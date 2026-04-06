import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface Category {
  id: string;
  name: string;
  description?: string;
  image_url?: string;
  image_path?: string;
  created_at?: string;
  updated_at?: string;
  business_id?: string;
  parent_id?: string | null;
  sort_order?: number;
}

const fetchCategories = async (): Promise<Category[]> => {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('name');

  if (error) throw error;
  return data || [];
};

export function useCategories() {
  const { data: categories = [], isLoading: loading, error, refetch } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
    staleTime: 60_000, // 1 min cache
  });

  return {
    categories,
    loading,
    error: error?.message || null,
    refetch,
  };
}
