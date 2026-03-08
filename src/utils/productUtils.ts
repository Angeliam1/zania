import { DatabaseProduct, Product } from '@/types';

const buildProductFallbackImage = (name: string, category?: string | null): string => {
  const title = (name || 'Product').replace(/[&<>"']/g, '').slice(0, 28);
  const subtitle = (category || 'Digital Den').replace(/[&<>"']/g, '').slice(0, 24);
  const svg = `
    <svg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'>
      <defs>
        <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' stop-color='#f8fafc' />
          <stop offset='100%' stop-color='#e2e8f0' />
        </linearGradient>
      </defs>
      <rect width='800' height='600' fill='url(#g)' />
      <rect x='70' y='120' width='660' height='360' rx='28' fill='#ffffff' stroke='#e2e8f0' stroke-width='2' />
      <circle cx='140' cy='190' r='32' fill='#fee2e2' />
      <rect x='125' y='175' width='30' height='30' rx='6' fill='#dc2626' />
      <text x='140' y='410' font-family='system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif' font-size='42' font-weight='700' fill='#0f172a'>${title}</text>
      <text x='140' y='455' font-family='system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif' font-size='24' fill='#475569'>${subtitle}</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

/**
 * Gets the best available image URL for a product
 * Priority: 1. products.image_url 2. primary product_image 3. first product_image 4. generated fallback
 */
const getProductImageUrl = (dbProduct: DatabaseProduct): string => {
  // 1. Check products.image_url first (should be synced with primary image)
  if (dbProduct.image_url && dbProduct.image_url.trim() !== '') {
    return dbProduct.image_url;
  }

  // 2. Check for primary image in product_images
  const sortedImages = dbProduct.product_images
    ?.sort((a, b) => a.display_order - b.display_order) || [];

  const primaryImage = sortedImages.find(img => img.is_primary);
  if (primaryImage?.image_url) {
    return primaryImage.image_url;
  }

  // 3. Fallback to first available image
  if (sortedImages.length > 0 && sortedImages[0]?.image_url) {
    return sortedImages[0].image_url;
  }

  // 4. Generate a clean fallback image
  return buildProductFallbackImage(dbProduct.name, dbProduct.categories?.name);
};

/**
 * Gets all image URLs for a product, sorted by display order
 */
const getProductImages = (dbProduct: DatabaseProduct): string[] => {
  const primaryUrl = getProductImageUrl(dbProduct);

  const sortedImages = dbProduct.product_images
    ?.sort((a, b) => a.display_order - b.display_order)
    .map(img => img.image_url)
    .filter(url => url && url.trim() !== '') || [];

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