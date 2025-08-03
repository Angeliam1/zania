import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Product } from '@/types';

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: productsData, error: productsError } = await supabase
        .from('products')
        .select(`
          *,
          categories (
            name
          )
        `)
        .eq('is_active', true);

      if (productsError) throw productsError;

      // Transform Supabase data to match our Product interface
      const transformedProducts: Product[] = (productsData || []).map(item => ({
        id: item.id,
        name: item.name,
        price: typeof item.price === 'string' ? parseFloat(item.price) : item.price,
        image: '/placeholder.svg', // Default image for now
        images: ['/placeholder.svg'],
        rating: 4.5, // Default rating
        reviews: Math.floor(Math.random() * 200) + 50, // Random reviews for demo
        category: item.categories?.name || 'General',
        brand: 'Generic', // Add brand to database later if needed
        description: item.description || '',
        features: [], // Add features to database later if needed
        inStock: item.stock_quantity > 0,
        stockLevel: item.stock_quantity,
        isNew: false,
        isFeatured: false, // We'll determine this based on some criteria
      }));

      setProducts(transformedProducts);
      
      // Set featured products (first 6 for now)
      setFeaturedProducts(transformedProducts.slice(0, 6));
    } catch (err) {
      console.error('Error fetching products:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return {
    products,
    featuredProducts,
    loading,
    error,
    refetch: fetchProducts,
  };
}