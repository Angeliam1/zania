export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  images?: string[];
  rating: number;
  reviews: number;
  category: string;
  subcategory?: string;
  brand: string;
  description: string;
  features: string[];
  inStock: boolean;
  stockLevel?: number;
  isNew?: boolean;
  isFeatured?: boolean;
  featured?: boolean;
  freeShipping?: boolean;
  unit?: string;
  variants?: ProductVariant[];
  vendorName?: string;
  vendorVerified?: boolean;
  vendorId?: string;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  name: string;
  value: string;
  sku: string;
  price: number;
  cost: number;
  price_adjustment: number;
  stock_quantity: number;
  attributes: Record<string, string>;
  is_default: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  image_url?: string;
}

export interface DatabaseProduct {
  id: string;
  name: string;
  description?: string;
  price: number;
  cost: number;
  stock_quantity: number;
  min_stock_level: number;
  category_id?: string;
  barcode?: string;
  sku: string;
  is_active: boolean;
  is_flash_sale?: boolean;
  old_price?: number;
  delivery_badge_text?: string;
  created_at: string;
  updated_at: string;
  image_url?: string;
  image?: string;
  features?: string[] | any;
  categories?: {
    id: string;
    name: string;
  };
  product_images?: Array<{
    id: string;
    image_url: string;
    display_order: number;
    is_primary: boolean;
    alt_text?: string;
  }>;
  product_variants?: Array<{
    id: string;
    product_id: string;
    name: string;
    value: string;
    sku: string | null;
    price: number | null;
    cost: number | null;
    price_adjustment: number | null;
    stock_quantity: number | null;
    attributes: Record<string, string> | any;
    is_default: boolean | null;
    is_active: boolean | null;
    created_at: string;
    updated_at: string | null;
  }>;
  vendors?: {
    id: string;
    store_name: string;
    is_verified: boolean;
  } | null;
}

export interface CartItem {
  product: Product;
  quantity: number;
  variantId?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: Address;
}

export interface Address {
  street: string;
  city: string;
  county: string;
  postalCode: string;
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: Date;
  deliveryDate?: Date;
}

export interface County {
  name: string;
  deliveryDays: number;
  deliveryCost: number;
  cashOnDelivery: boolean;
  cities?: string[];
}
