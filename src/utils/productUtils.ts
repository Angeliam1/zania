import { DatabaseProduct, Product } from '@/types';
import fallbackKitchenAppliances from '@/assets/fallback-kitchen-appliances.jpg';
import fallbackHomeAppliances from '@/assets/fallback-home-appliances.jpg';
import fallbackTvEntertainment from '@/assets/fallback-tv-entertainment.jpg';
import fallbackElectronics from '@/assets/fallback-electronics.jpg';
import fallbackHomeBedding from '@/assets/fallback-home-bedding.jpg';
import fallbackWaterCooling from '@/assets/fallback-water-cooling.jpg';

const getCategoryFallbackImage = (category?: string | null): string => {
  const normalized = (category || '').toLowerCase();

  if (normalized.includes('kitchen')) return fallbackKitchenAppliances;
  if (normalized.includes('home appliance')) return fallbackHomeAppliances;
  if (normalized.includes('tv') || normalized.includes('entertainment')) return fallbackTvEntertainment;
  if (normalized.includes('bedding')) return fallbackHomeBedding;
  if (normalized.includes('water') || normalized.includes('cooling')) return fallbackWaterCooling;
  if (normalized.includes('electronic')) return fallbackElectronics;

  return fallbackElectronics;
};

/**
 * Gets the best available image URL for a product
 * Priority: 1. products.image_url 2. primary product_image 3. first product_image 4. category fallback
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

  // 4. Fallback to category image
  return getCategoryFallbackImage(dbProduct.categories?.name);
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

  // Calculate random but realistic metrics for demo
  const baseReviews = Math.floor(Math.random() * 200) + 50;
  const baseRating = 3.5 + (Math.random() * 1.5); // 3.5 to 5.0 rating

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

  return {
    id: dbProduct.id,
    name: dbProduct.name,
    price: dbProduct.price,
    image: imageUrl,
    images: allImages,
    rating: Math.round(baseRating * 10) / 10,
    reviews: baseReviews,
    category: dbProduct.categories?.name || 'General',
    brand: extractBrandFromName(dbProduct.name) || 'Digital Den',
    description: dbProduct.description || `Premium ${dbProduct.name} available at Digital Den. High quality product with excellent features and reliable performance.`,
    features: dbProduct.features && Array.isArray(dbProduct.features) && dbProduct.features.length > 0
      ? dbProduct.features
      : generateFeatures(dbProduct.categories?.name || 'General'),
    inStock: dbProduct.stock_quantity > 0,
    stockLevel: dbProduct.stock_quantity,
    isNew,
    isFeatured: dbProduct.stock_quantity > 100 || isNew, // Featured if high stock or new
    freeShipping: dbProduct.price > 5000, // Free shipping for orders over 5000 KSh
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