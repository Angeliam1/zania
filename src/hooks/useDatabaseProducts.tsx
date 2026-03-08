import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { DatabaseProduct } from '@/types';
import { allDigitalDenProducts } from '@/data/digitalDenProducts';

export const useDatabaseProducts = () => {
  const query = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      try {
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

        const processedProducts = (data as unknown as DatabaseProduct[]) || [];
        if (processedProducts.length === 0) {
          // Fallback to local data if DB returns empty
          return allDigitalDenProducts.sort(() => Math.random() - 0.5) as unknown as DatabaseProduct[];
        }
        return processedProducts.sort(() => Math.random() - 0.5);
      } catch (error) {
        console.warn('Supabase unavailable, using local product data:', error);
        // Fallback to local product data when Supabase is down
        return allDigitalDenProducts.sort(() => Math.random() - 0.5) as unknown as DatabaseProduct[];
      }
    },
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  return {
    products: query.data ?? [],
    loading: query.isLoading,
    error: query.error ? (query.error as any).message || 'Failed to fetch products' : '',
    refetch: query.refetch,
  };
};
