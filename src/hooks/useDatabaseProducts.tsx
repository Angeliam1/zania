import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { DatabaseProduct } from '@/types';

export const useDatabaseProducts = () => {
  const query = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const { data, error: fetchError } = await supabase
        .from('products')
        .select(`
          *,
          categories (
            id,
            name
          ),
          product_images (
            id,
            image_url,
            display_order,
            is_primary,
            alt_text
          ),
          product_variants (
            id,
            product_id,
            sku,
            price,
            cost,
            stock_quantity,
            attributes,
            is_default,
            is_active,
            created_at,
            updated_at
          )
        `)
        .eq('is_active', true);

      if (fetchError) throw fetchError;

      // Keep behavior: randomized product order
      const processedProducts = (data as unknown as DatabaseProduct[]) || [];
      return processedProducts.sort(() => Math.random() - 0.5);
    },
  });

  return {
    products: query.data ?? [],
    loading: query.isLoading,
    error: query.error ? (query.error as any).message || 'Failed to fetch products' : '',
    refetch: query.refetch,
  };
};