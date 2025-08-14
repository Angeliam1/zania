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

      // Process the data to include the primary image
      const processedProducts = (data as unknown as DatabaseProduct[])?.map(product => {
        let primaryImageUrl = "/placeholder.svg";
        
        // Try to get primary image from product_images
        if (product.product_images && product.product_images.length > 0) {
          const primaryImage = product.product_images.find(img => img.is_primary);
          if (primaryImage) {
            primaryImageUrl = primaryImage.image_url;
          } else {
            // If no primary image, use the first image
            primaryImageUrl = product.product_images[0].image_url;
          }
        } else if (product.image_url) {
          // Fallback to image_url field
          primaryImageUrl = product.image_url;
        }
        
        return {
          ...product,
          image: primaryImageUrl
        };
      }) || [];
      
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