import { DatabaseProduct, Product } from '@/types';

/**
 * Gets the best available image URL for a product
 * Priority: 1. products.image_url 2. primary product_image 3. first product_image 4. neutral placeholder
 */
const getProductImageUrl = (dbProduct: DatabaseProduct): string => {
  // 1. Check products.image_url first (should be synced with primary image)
  if (dbProduct.image_url && dbProduct.image_url.trim() !== '') {
    return dbProduct.image_url;
  }

  // 2. Check for primary image in product_images
  const sortedImages = [...(dbProduct.product_images ?? [])].sort((a, b) => a.display_order - b.display_order);

  const primaryImage = sortedImages.find(img => img.is_primary);
  if (primaryImage?.image_url) {
    return primaryImage.image_url;
  }

  // 3. Fallback to first available image
  if (sortedImages.length > 0 && sortedImages[0]?.image_url) {
    return sortedImages[0].image_url;
  }

  // 4. No product image exists in backend yet
  return '/placeholder.svg';
};

/**
 * Gets all image URLs for a product, sorted by display order
 */
const getProductImages = (dbProduct: DatabaseProduct): string[] => {
  const primaryUrl = getProductImageUrl(dbProduct);

  const sortedImages = [...(dbProduct.product_images ?? [])]
    .sort((a, b) => a.display_order - b.display_order)
    .map(img => img.image_url)
    .filter(url => url && url.trim() !== '');

  // If we have product_images, use them
  if (sortedImages.length > 0) {
    return sortedImages;
  }

  // Fallback to the primary URL
  return [primaryUrl];
};

/**
 * Converts a DatabaseProduct to a Product for compatibility with existing components
 */
export const convertDatabaseProductToProduct = (dbProduct: DatabaseProduct): Product => {
  const imageUrl = getProductImageUrl(dbProduct);
  const allImages = getProductImages(dbProduct);

  // Calculate if product is new (created within last 30 days)
  const isNew = dbProduct.created_at ?
    (Date.now() - new Date(dbProduct.created_at).getTime()) < (30 * 24 * 60 * 60 * 1000) : false;

  // Use DB values when available, otherwise generate deterministic values from product id
  const hashCode = dbProduct.id.split('').reduce((acc, ch) => ((acc << 5) - acc + ch.charCodeAt(0)) | 0, 0);
  const baseReviews = (dbProduct as any).reviews_count || (Math.abs(hashCode % 200) + 50);
  const baseRating = (dbProduct as any).rating || (3.5 + ((Math.abs(hashCode >> 8) % 15) / 10));

  // Generate realistic features based on category
  const generateFeatures = (category: string): string[] => {
    const commonFeatures = ['High Quality Build', 'Reliable Performance', 'Easy to Use'];
    const categoryFeatures: Record<string, string[]> = {
      'Electronics': ['Energy Efficient', 'Latest Technology', 'Wireless Connectivity'],
      'Kitchen Appliances': ['Stainless Steel', 'Easy Clean', 'Multiple Settings'],
      'Computers & Laptops': ['Fast Processor', 'Large Storage', 'HD Display'],
      'Mobile Phones': ['Long Battery Life', 'High Resolution Camera', '4G/5G Ready'],
      'Home & Garden': ['Durable Materials', 'Weather Resistant', 'Easy Assembly']
    };

    return [
      ...commonFeatures,
      ...(categoryFeatures[category] || categoryFeatures['Electronics'])
    ];
  };

  // Use real original_price from DB for discount display
  const originalPrice = (dbProduct as any).original_price && (dbProduct as any).original_price > dbProduct.price
    ? (dbProduct as any).original_price
    : (dbProduct.old_price && dbProduct.old_price > dbProduct.price ? dbProduct.old_price : undefined);

  // Use badge from DB for delivery badge text
  const deliveryBadge = (dbProduct as any).badge || (dbProduct as any).delivery_badge_text || null;

  return {
    id: dbProduct.id,
    name: dbProduct.name,
    price: dbProduct.price,
    originalPrice,
    image: imageUrl,
    images: allImages,
    rating: Math.round(baseRating * 10) / 10,
    reviews: baseReviews,
    category: dbProduct.categories?.name || 'General',
    brand: (dbProduct as any).brand || extractBrandFromName(dbProduct.name) || 'ZANIA',
    description: dbProduct.description || `Premium ${dbProduct.name} available at ZANIA. High quality product with excellent features and reliable performance.`,
    features: dbProduct.features && Array.isArray(dbProduct.features) && dbProduct.features.length > 0
      ? dbProduct.features
      : generateFeatures(dbProduct.categories?.name || 'General'),
    inStock: dbProduct.stock_quantity > 0,
    stockLevel: dbProduct.stock_quantity,
    isNew,
    isFeatured: dbProduct.stock_quantity > 100 || isNew,
    freeShipping: dbProduct.price > 5000,
    unit: deliveryBadge || undefined,
  };
};

// Helper function to extract brand from product name
const extractBrandFromName = (name: string): string | null => {
  const commonBrands = [
    'Samsung', 'Apple', 'Sony', 'LG', 'HP', 'Dell', 'Lenovo', 'Acer', 'Asus',
    'Nokia', 'Huawei', 'Xiaomi', 'Oppo', 'Vivo', 'Tecno', 'Infinix',
    'Vitron', 'Ramtons', 'Binatone', 'Nunix', 'Hotpoint'
  ];

  const upperName = name.toUpperCase();
  for (const brand of commonBrands) {
    if (upperName.includes(brand.toUpperCase())) {
      return brand;
    }
  }
  return null;
};