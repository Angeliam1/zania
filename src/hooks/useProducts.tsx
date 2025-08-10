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

      if (productsError) {
        console.error('Error fetching from database:', productsError);
        setError(productsError.message);
        setProducts([]);
        setFeaturedProducts([]);
        setLoading(false);
        return;
      }

      // Only use database products - no fallback to static data
      if (productsData && productsData.length > 0) {
        const transformedProducts: Product[] = productsData.map(item => ({
          id: item.id,
          name: item.name,
          price: typeof item.price === 'string' ? parseFloat(item.price) : item.price,
          image: item.image_url || '/placeholder.svg',
          images: Array.isArray(item.images) && item.images.length > 0 ? item.images.map(img => String(img)) : [item.image_url || '/placeholder.svg'],
          rating: 4.5, // Default rating
          reviews: Math.floor(Math.random() * 200) + 50, // Random reviews for demo
          category: item.categories?.name || 'General',
          brand: 'Generic', // Add brand to database later if needed
          description: item.description || '',
          features: [], // Add features to database later if needed
          inStock: item.stock_quantity > 0,
          stockLevel: item.stock_quantity,
          isNew: false,
          isFeatured: false,
        }));

        setProducts(transformedProducts);
        setFeaturedProducts(transformedProducts.filter(p => p.isFeatured));
        
        console.log(`Loaded ${transformedProducts.length} products from database`);
      } else {
        // No database products - show empty state
        console.log('No products found in database');
        setProducts([]);
        setFeaturedProducts([]);
      }
    } catch (err) {
      console.error('Error fetching products:', err);
      setError('Failed to load products');
      setProducts([]);
      setFeaturedProducts([]);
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