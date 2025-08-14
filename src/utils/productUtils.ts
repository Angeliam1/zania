import { DatabaseProduct, Product } from '@/types';

/**
 * Converts a DatabaseProduct to a Product for compatibility with existing components
 */
export const convertDatabaseProductToProduct = (dbProduct: DatabaseProduct): Product => {
  // Get primary image or first image
  const primaryImage = dbProduct.product_images?.find(img => img.is_primary);
  const firstImage = dbProduct.product_images?.[0];
  const defaultImage = '/placeholder.svg';
  
  return {
    id: dbProduct.id,
    name: dbProduct.name,
    price: dbProduct.price,
    image: primaryImage?.image_url || firstImage?.image_url || defaultImage,
    images: dbProduct.product_images
      ?.sort((a, b) => a.display_order - b.display_order)
      .map(img => img.image_url) || [],
    rating: 4.5, // Default rating - you might want to calculate this from reviews
    reviews: 0, // Default reviews count - you might want to fetch this from reviews table
    category: dbProduct.categories?.name || 'General',
    brand: 'Generic', // Default brand - you might want to add this to your database
    description: dbProduct.description || '',
    features: [], // Default features - you might want to add this to your database
    inStock: dbProduct.stock_quantity > 0,
    stockLevel: dbProduct.stock_quantity,
    isNew: false, // Default - you might want to calculate this based on created_at
    isFeatured: false, // Default - you might want to add this to your database
    freeShipping: false, // Default - you might want to add this to your database
  };
};