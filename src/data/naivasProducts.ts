import { Product } from '@/types';

// Product arrays by category - ready for your products
export const smartphoneProducts: Product[] = [];
export const computerLaptopProducts: Product[] = [];
export const tvAudioProducts: Product[] = [];
export const gamingProducts: Product[] = [];
export const cameraProducts: Product[] = [];
export const wearableProducts: Product[] = [];
export const kitchenApplianceProducts: Product[] = [];
export const homeApplianceProducts: Product[] = [];
export const smartHomeProducts: Product[] = [];
export const accessoryProducts: Product[] = [];
export const officeElectronicsProducts: Product[] = [];
export const outdoorElectronicsProducts: Product[] = [];

// All products combined
export const allDigitalDenProducts: Product[] = [
  ...smartphoneProducts,
  ...computerLaptopProducts,
  ...tvAudioProducts,
  ...gamingProducts,
  ...cameraProducts,
  ...wearableProducts,
  ...kitchenApplianceProducts,
  ...homeApplianceProducts,
  ...smartHomeProducts,
  ...accessoryProducts,
  ...officeElectronicsProducts,
  ...outdoorElectronicsProducts
];

// Categories for Digital Den - Electronics & Household Goods Store
export const digitalDenCategories = [
  {
    id: 'smartphones',
    name: 'Smartphones',
    icon: '📱',
    subcategories: ['Android Phones', 'iPhones', 'Budget Phones', 'Flagship Phones', 'Gaming Phones']
  },
  {
    id: 'computers-laptops',
    name: 'Computers & Laptops',
    icon: '💻',
    subcategories: ['Laptops', 'Desktop PCs', 'Gaming PCs', 'Tablets', 'Accessories']
  },
  {
    id: 'tv-audio',
    name: 'TV & Audio',
    icon: '📺',
    subcategories: ['Smart TVs', 'Sound Systems', 'Headphones', 'Speakers', 'Home Theater']
  },
  {
    id: 'gaming',
    name: 'Gaming',
    icon: '🎮',
    subcategories: ['Gaming Consoles', 'Gaming Accessories', 'PC Gaming', 'VR Gaming', 'Gaming Chairs']
  },
  {
    id: 'cameras',
    name: 'Cameras & Photography',
    icon: '📸',
    subcategories: ['DSLR Cameras', 'Mirrorless Cameras', 'Action Cameras', 'Camera Accessories', 'Drones']
  },
  {
    id: 'wearables',
    name: 'Wearables',
    icon: '⌚',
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

export const naivasCategories = digitalDenCategories;
export const allNaivasProducts = allDigitalDenProducts; // For compatibility with existing hooks
export const featuredProducts = allDigitalDenProducts.filter(product => product.isFeatured).slice(0, 8);
