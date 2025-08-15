import { DatabaseProduct, Product } from '@/types';

/**
 * Converts a DatabaseProduct to a Product for compatibility with existing components
 */
export const convertDatabaseProductToProduct = (dbProduct: DatabaseProduct): Product => {
  // Get primary image from database or first image
  const primaryImage = dbProduct.product_images?.find(img => img.is_primary);
  const firstImage = dbProduct.product_images?.[0];
  
  // Use image_url from products table if available, then product_images, then default
  let imageUrl = '/placeholder.svg';
  if (dbProduct.image_url && dbProduct.image_url.trim() !== '') {
    imageUrl = dbProduct.image_url;
  } else if (primaryImage?.image_url) {
    imageUrl = primaryImage.image_url;
  } else if (firstImage?.image_url) {
    imageUrl = firstImage.image_url;
  }
  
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
    images: dbProduct.product_images
      ?.sort((a, b) => a.display_order - b.display_order)
      .map(img => img.image_url) || [imageUrl],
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