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
      const mappedVariants: ProductVariant[] = (data || []).map(v => {
        let attrs = (v.attributes as Record<string, string>) || {};
        // Auto-populate attributes from name/value if attributes is empty
        if (Object.keys(attrs).length === 0 && v.name && v.value) {
          attrs = { [v.name]: v.value };
        }
        return {
          ...v,
          sku: v.sku || '',
          price: v.price || 0,
          cost: v.cost || 0,
          price_adjustment: v.price_adjustment || 0,
          stock_quantity: v.stock_quantity || 0,
          is_default: v.is_default || false,
          is_active: v.is_active || true,
          updated_at: v.updated_at || '',
          attributes: attrs,
        };
      });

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
