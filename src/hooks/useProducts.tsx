import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Product } from '@/types';

/**
 * Public storefront hook — queries products table directly.
 * Only shows active products. NO legacy public_products view.
 */
export function useProducts() {
  const query = useQuery({
    queryKey: ['public-products'],
    queryFn: async () => {
      const { data, error } = await supabase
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
          vendors (
            id,
            store_name,
            is_verified
          )
        `)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('SUPABASE ERROR (public products):', error);
        throw error;
      }

      if (!data || data.length === 0) {
        return [] as Product[];
      }

      const transformedProducts: Product[] = data.map(item => {
        const primaryImage = item.product_images?.find((img: any) => img.is_primary);
        const mainImage = primaryImage?.image_url || item.image_url || item.image || '/placeholder.svg';
        const allImages = item.product_images?.length
          ? item.product_images
              .sort((a: any, b: any) => (a.display_order || 0) - (b.display_order || 0))
              .map((img: any) => img.image_url)
          : [mainImage];

        return {
          id: item.id,
          name: item.name,
          price: typeof item.price === 'string' ? parseFloat(item.price) : item.price,
          originalPrice: item.original_price ? Number(item.original_price) : undefined,
          image: mainImage,
          images: allImages,
          rating: item.rating || 4.5,
          reviews: item.reviews_count || 0,
          category: item.categories?.name || item.category || 'General',
          brand: item.brand || 'Generic',
          description: item.description || '',
          features: [],
          inStock: (item.stock_quantity ?? 0) > 0,
          stockLevel: item.stock_quantity ?? 0,
          isNew: false,
          isFeatured: item.featured || false,
          featured: item.featured || false,
          vendorName: item.vendors?.store_name,
          vendorVerified: item.vendors?.is_verified || false,
          vendorId: item.vendor_id || undefined,
        };
      });

      return transformedProducts;
    },
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  return {
    products: query.data ?? [],
    featuredProducts: (query.data ?? []).filter(p => p.isFeatured),
    loading: query.isLoading,
    error: query.error ? (query.error as Error).message : null,
    refetch: query.refetch,
  };
}
