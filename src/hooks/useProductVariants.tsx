import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { ProductVariant } from '@/types';

export const useProductVariants = (productId?: string) => {
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchVariants = async () => {
    if (!productId) {
      setVariants([]);
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const { data, error: fetchError } = await supabase
        .from('product_variants')
        .select('*')
        .eq('product_id', productId)
        .eq('is_active', true)
        .order('is_default', { ascending: false })
        .order('price', { ascending: true });

      if (fetchError) {
        throw fetchError;
      }

      // Map database variants to ProductVariant type
      const mappedVariants: ProductVariant[] = (data || []).map(v => ({
        ...v,
        attributes: v.attributes as Record<string, string>
      }));

      setVariants(mappedVariants);
      setError('');
    } catch (error: any) {
      setError(error.message || 'Failed to fetch variants');
      setVariants([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVariants();
  }, [productId]);

  return {
    variants,
    loading,
    error,
    refetch: fetchVariants
  };
};
