import { Product } from '@/types';

// Categories for Digital Den - Electronics Store
export const digitalDenCategories = [
  {
    id: 'smartphones',
    name: 'Smartphones',
    icon: '📱',
    image: '/src/assets/category-smartphones.jpg',
    subcategories: ['Android Phones', 'iPhones', 'Budget Phones', 'Flagship Phones', 'Gaming Phones']
  },
  {
    id: 'computers-laptops',
    name: 'Computers & Laptops',
    icon: '💻',
    image: '/src/assets/category-laptops.jpg',
    subcategories: ['Laptops', 'Desktop PCs', 'Gaming PCs', 'Tablets', 'Accessories']
  },
  {
    id: 'tv-audio',
    name: 'TV & Audio',
    icon: '📺',
    image: '/src/assets/category-tv-audio.jpg',
    subcategories: ['Smart TVs', 'Sound Systems', 'Headphones', 'Speakers', 'Home Theater']
  },
  {
    id: 'gaming',
    name: 'Gaming',
    icon: '🎮',
    image: '/src/assets/category-gaming.jpg',
    subcategories: ['Gaming Consoles', 'Gaming Accessories', 'PC Gaming', 'VR Gaming', 'Gaming Chairs']
  },
  {
    id: 'cameras',
    name: 'Cameras & Photography',
    icon: '📸',
    image: '/src/assets/category-cameras.jpg',
    subcategories: ['DSLR Cameras', 'Mirrorless Cameras', 'Action Cameras', 'Camera Accessories', 'Drones']
  },
  {
    id: 'wearables',
    name: 'Wearables',
    icon: '⌚',
    image: '/src/assets/category-wearables.jpg',
    subcategories: ['Smart Watches', 'Fitness Trackers', 'Wireless Earbuds', 'Smart Bands']
  },
  {
    id: 'kitchen-appliances',
    name: 'Kitchen Appliances',
    icon: '🍳',
    subcategories: ['Refrigerators', 'Microwaves', 'Blenders', 'Coffee Makers', 'Small Appliances']
  },
  {
    id: 'home-appliances',
    name: 'Home Appliances',
    icon: '🏠',
    subcategories: ['Washing Machines', 'Air Conditioners', 'Vacuum Cleaners', 'Water Heaters', 'Fans']
  },
  {
    id: 'smart-home',
    name: 'Smart Home',
    icon: '🏡',
    subcategories: ['Smart Lights', 'Smart Security', 'Smart Speakers', 'Smart Plugs', 'Smart Doorbells']
  },
  {
    id: 'accessories',
    name: 'Accessories',
    icon: '🔌',
    subcategories: ['Phone Cases', 'Chargers & Cables', 'Power Banks', 'Memory Cards', 'Screen Protectors']
  },
  {
    id: 'office-electronics',
    name: 'Office Electronics',
    icon: '🖥️',
    subcategories: ['Printers', 'Monitors', 'Keyboards & Mouse', 'Webcams', 'Office Chairs']
  },
  {
    id: 'outdoor-electronics',
    name: 'Outdoor & Sports',
    icon: '🏃',
    subcategories: ['Sports Electronics', 'Outdoor Gadgets', 'Car Electronics', 'Fitness Equipment']
  }
];

// Sample products for Digital Den
export const allDigitalDenProducts: Product[] = [
  {
    id: '1',
    name: 'iPhone 15 Pro Max',
    brand: 'Apple',
    price: 189900,
    originalPrice: 199900,
    image: '/api/placeholder/300/300',
    category: 'Smartphones',
    subcategory: 'iPhones',
    rating: 4.8,
    reviews: 2547,
    inStock: true,
    isNew: true,
    isFeatured: true,
    description: 'Latest iPhone with titanium design and A17 Pro chip',
    features: ['A17 Pro Chip', 'Titanium Design', '48MP Camera', 'Action Button']
  },
  {
    id: '2',
    name: 'Samsung Galaxy S24 Ultra',
    brand: 'Samsung',
    price: 164900,
    originalPrice: 179900,
    image: '/api/placeholder/300/300',
    category: 'Smartphones',
    subcategory: 'Android Phones',
    rating: 4.7,
    reviews: 1893,
    inStock: true,
    isNew: true,
    isFeatured: true,
    description: 'Premium Android phone with S Pen and AI features',
    features: ['200MP Camera', 'S Pen Included', 'AI Features', '5000mAh Battery']
  },
  {
    id: '3',
    name: 'MacBook Pro M3',
    brand: 'Apple',
    price: 239900,
    originalPrice: 259900,
    image: '/api/placeholder/300/300',
    category: 'Computers & Laptops',
    subcategory: 'Laptops',
    rating: 4.9,
    reviews: 856,
    inStock: true,
    isNew: true,
    isFeatured: true,
    description: 'Professional laptop with M3 chip for creative work',
    features: ['M3 Chip', '16GB RAM', '512GB SSD', 'Liquid Retina Display']
  },
  {
    id: '4',
    name: 'Sony WH-1000XM5',
    brand: 'Sony',
    price: 42900,
    originalPrice: 49900,
    image: '/api/placeholder/300/300',
    category: 'TV & Audio',
    subcategory: 'Headphones',
    rating: 4.6,
    reviews: 1247,
    inStock: true,
    isFeatured: true,
    description: 'Premium noise-canceling wireless headphones',
    features: ['Active Noise Canceling', '30hr Battery', 'Quick Charge', 'Multipoint Connection']
  },
  {
    id: '5',
    name: 'PlayStation 5',
    brand: 'Sony',
    price: 74900,
    originalPrice: 79900,
    image: '/api/placeholder/300/300',
    category: 'Gaming',
    subcategory: 'Gaming Consoles',
    rating: 4.8,
    reviews: 3421,
    inStock: true,
    isFeatured: true,
    description: 'Next-gen gaming console with ultra-fast SSD',
    features: ['Ultra-fast SSD', '4K Gaming', 'Ray Tracing', 'DualSense Controller']
  },
  {
    id: '6',
    name: 'Canon EOS R6 Mark II',
    brand: 'Canon',
    price: 324900,
    originalPrice: 349900,
    image: '/api/placeholder/300/300',
    category: 'Cameras & Photography',
    subcategory: 'Mirrorless Cameras',
    rating: 4.7,
    reviews: 567,
    inStock: true,
    isFeatured: true,
    description: 'Professional mirrorless camera for photography',
    features: ['24.2MP Full-Frame Sensor', '4K Video', 'Image Stabilization', 'Dual Card Slots']
  }
];

export const featuredProducts = allDigitalDenProducts.filter(product => product.isFeatured).slice(0, 8);