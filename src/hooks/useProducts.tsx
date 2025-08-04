import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Product } from '@/types';
import { allProducts as staticProducts, featuredProducts as staticFeatured } from '@/data/products';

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
        console.warn('Error fetching from database, using static data:', productsError);
        // Fallback to static data
        setProducts(staticProducts);
        setFeaturedProducts(staticFeatured);
        setLoading(false);
        return;
      }

      // If we have database products, transform and use them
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

        // Combine database products with static products for better user experience
        const allProductsCombined = [...transformedProducts, ...staticProducts];
        setProducts(allProductsCombined);
        
        // Set featured products - mix of database and static
        const featuredCombined = [...transformedProducts.slice(0, 3), ...staticFeatured.slice(0, 3)];
        setFeaturedProducts(featuredCombined);
        
        console.log(`Loaded ${transformedProducts.length} database products and ${staticProducts.length} static products`);
      } else {
        // No database products, use static data
        setProducts(staticProducts);
        setFeaturedProducts(staticFeatured);
      }
    } catch (err) {
      console.error('Error fetching products:', err);
      // Fallback to static data on any error
      setProducts(staticProducts);
      setFeaturedProducts(staticFeatured);
      setError(null); // Don't show error, just use static data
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