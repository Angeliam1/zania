import { DatabaseProduct, Product, ProductVariant } from '@/types';

const getProductImageUrl = (dbProduct: DatabaseProduct): string => {
  if (dbProduct.image_url && dbProduct.image_url.trim() !== '') {
    return dbProduct.image_url;
  }
  const sortedImages = [...(dbProduct.product_images ?? [])].sort((a, b) => a.display_order - b.display_order);
  const primaryImage = sortedImages.find(img => img.is_primary);
  if (primaryImage?.image_url) return primaryImage.image_url;
  if (sortedImages.length > 0 && sortedImages[0]?.image_url) return sortedImages[0].image_url;
  return '/placeholder.svg';
};

const getProductImages = (dbProduct: DatabaseProduct): string[] => {
  const primaryUrl = getProductImageUrl(dbProduct);
  const sortedImages = [...(dbProduct.product_images ?? [])]
    .sort((a, b) => a.display_order - b.display_order)
    .map(img => img.image_url)
    .filter(url => url && url.trim() !== '');
  return sortedImages.length > 0 ? sortedImages : [primaryUrl];
};

export const convertDatabaseProductToProduct = (dbProduct: DatabaseProduct): Product => {
  const imageUrl = getProductImageUrl(dbProduct);
  const allImages = getProductImages(dbProduct);

  const isNew = dbProduct.created_at ?
    (Date.now() - new Date(dbProduct.created_at).getTime()) < (30 * 24 * 60 * 60 * 1000) : false;

  const hashCode = dbProduct.id.split('').reduce((acc, ch) => ((acc << 5) - acc + ch.charCodeAt(0)) | 0, 0);
  const baseReviews = (dbProduct as any).reviews_count || (Math.abs(hashCode % 200) + 50);
  const baseRating = (dbProduct as any).rating || (3.5 + ((Math.abs(hashCode >> 8) % 15) / 10));

  const generateFeatures = (category: string): string[] => {
    const commonFeatures = ['High Quality Build', 'Reliable Performance', 'Easy to Use'];
    const categoryFeatures: Record<string, string[]> = {
      'Electronics': ['Energy Efficient', 'Latest Technology', 'Wireless Connectivity'],
      'Kitchen Appliances': ['Stainless Steel', 'Easy Clean', 'Multiple Settings'],
      'Computers & Laptops': ['Fast Processor', 'Large Storage', 'HD Display'],
      'Mobile Phones': ['Long Battery Life', 'High Resolution Camera', '4G/5G Ready'],
      'Home & Garden': ['Durable Materials', 'Weather Resistant', 'Easy Assembly']
    };
    return [...commonFeatures, ...(categoryFeatures[category] || categoryFeatures['Electronics'])];
  };

  const originalPrice = (dbProduct as any).original_price && (dbProduct as any).original_price > dbProduct.price
    ? (dbProduct as any).original_price
    : (dbProduct.old_price && dbProduct.old_price > dbProduct.price ? dbProduct.old_price : undefined);

  const deliveryBadge = (dbProduct as any).badge || (dbProduct as any).delivery_badge_text || null;

  // Map variants with proper typing
  // If attributes JSON is empty but name/value exist, auto-populate attributes
  const variants: ProductVariant[] = (dbProduct.product_variants || [])
    .filter(v => v.is_active)
    .map(v => {
      let attrs = (v.attributes as Record<string, string>) || {};
      // Auto-populate attributes from name/value columns if attributes is empty
      if (Object.keys(attrs).length === 0 && v.name && v.value) {
        attrs = { [v.name]: v.value };
      }
      return {
        ...v,
        sku: v.sku || '',
        price: v.price || dbProduct.price,
        cost: v.cost || 0,
        price_adjustment: (v as any).price_adjustment || 0,
        stock_quantity: v.stock_quantity || 0,
        name: v.name || '',
        value: v.value || '',
        is_default: v.is_default || false,
        is_active: v.is_active || true,
        created_at: v.created_at || '',
        updated_at: v.updated_at || '',
        attributes: attrs,
      };
    });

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
    description: dbProduct.description || `Premium ${dbProduct.name} available at ZANIA.`,
    features: dbProduct.features && Array.isArray(dbProduct.features) && dbProduct.features.length > 0
      ? dbProduct.features
      : generateFeatures(dbProduct.categories?.name || 'General'),
    inStock: dbProduct.stock_quantity > 0,
    stockLevel: dbProduct.stock_quantity,
    isNew,
    isFeatured: dbProduct.stock_quantity > 100 || isNew,
    freeShipping: dbProduct.price > 5000,
    unit: deliveryBadge || undefined,
    variants: variants.length > 0 ? variants : undefined,
    vendorName: dbProduct.vendors?.store_name || undefined,
    vendorVerified: dbProduct.vendors?.is_verified || false,
    vendorId: dbProduct.vendors?.id || undefined,
  };
};

const extractBrandFromName = (name: string): string | null => {
  const commonBrands = [
    'Samsung', 'Apple', 'Sony', 'LG', 'HP', 'Dell', 'Lenovo', 'Acer', 'Asus',
    'Nokia', 'Huawei', 'Xiaomi', 'Oppo', 'Vivo', 'Tecno', 'Infinix',
    'Vitron', 'Ramtons', 'Binatone', 'Nunix', 'Hotpoint'
  ];
  const upperName = name.toUpperCase();
  for (const brand of commonBrands) {
    if (upperName.includes(brand.toUpperCase())) return brand;
  }
  return null;
};

/**
 * Extract all unique variant attribute values across all products for filtering
 */
export const extractVariantFilters = (products: Product[]): Record<string, string[]> => {
  const attributeMap: Record<string, Set<string>> = {};
  
  for (const product of products) {
    if (!product.variants) continue;
    for (const variant of product.variants) {
      for (const [key, value] of Object.entries(variant.attributes)) {
        if (!attributeMap[key]) attributeMap[key] = new Set();
        attributeMap[key].add(value);
      }
    }
  }
  
  const result: Record<string, string[]> = {};
  for (const [key, values] of Object.entries(attributeMap)) {
    result[key] = Array.from(values).sort();
  }
  return result;
};
