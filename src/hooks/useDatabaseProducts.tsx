import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { DatabaseProduct } from '@/types';

export const useDatabaseProducts = () => {
  const [products, setProducts] = useState<DatabaseProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError('');
      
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

      if (fetchError) {
        throw fetchError;
      }

      // Return the data directly - let productUtils handle image processing
      // Randomize the order of products
      const processedProducts = (data as unknown as DatabaseProduct[]) || [];
      const randomizedProducts = processedProducts.sort(() => Math.random() - 0.5);
      
      setProducts(randomizedProducts);
      setError('');
    } catch (error: any) {
      setError(error.message || 'Failed to fetch products');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const refetch = () => fetchProducts();

  return {
    products,
    loading,
    error,
    refetch
  };
};