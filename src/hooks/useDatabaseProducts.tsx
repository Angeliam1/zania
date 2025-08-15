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
          )
        `)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (fetchError) {
        console.error('Error fetching products:', fetchError);
        setError('Failed to fetch products');
        return;
      }

      // Return the data directly - let productUtils handle image processing
      const processedProducts = (data as unknown as DatabaseProduct[]) || [];
      
      setProducts(processedProducts);
    } catch (error) {
      console.error('Error:', error);
      setError('An unexpected error occurred');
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