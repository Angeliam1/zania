import { Product } from '@/types';

// Empty product arrays - ready for your products
export const groceriesProducts: Product[] = [];
export const freshProduceProducts: Product[] = [];
export const dairyProducts: Product[] = [];
export const personalCareProducts: Product[] = [];
export const householdProducts: Product[] = [];
export const beveragesProducts: Product[] = [];

// All products combined
export const allNaivasProducts: Product[] = [];

// Categories for navigation (keeping structure for when you add products)
export const digitalDenCategories = [
  {
    id: 'groceries',
    name: 'Groceries',
    icon: '🛒',
    subcategories: ['Flour & Grains', 'Rice & Cereals', 'Cooking Oil', 'Sugar & Sweeteners', 'Spices & Seasonings']
  },
  {
    id: 'fresh-produce',
    name: 'Fresh Produce',
    icon: '🥬',
    subcategories: ['Vegetables', 'Fruits', 'Herbs', 'Organic']
  },
  {
    id: 'dairy-eggs',
    name: 'Dairy & Eggs',
    icon: '🥛',
    subcategories: ['Milk', 'Yogurt', 'Cheese', 'Eggs', 'Butter']
  },
  {
    id: 'meat-poultry',
    name: 'Meat & Poultry',
    icon: '🥩',
    subcategories: ['Beef', 'Chicken', 'Fish', 'Pork', 'Processed Meat']
  },
  {
    id: 'personal-care',
    name: 'Personal Care',
    icon: '🧴',
    subcategories: ['Soap & Body Wash', 'Oral Care', 'Hair Care', 'Skin Care', 'Feminine Care']
  },
  {
    id: 'household',
    name: 'Household',
    icon: '🏠',
    subcategories: ['Cleaning Supplies', 'Paper Products', 'Kitchen Supplies', 'Storage']
  },
  {
    id: 'beverages',
    name: 'Beverages',
    icon: '🥤',
    subcategories: ['Soft Drinks', 'Water', 'Tea & Coffee', 'Juices', 'Energy Drinks']
  },
  {
    id: 'electronics',
    name: 'Electronics',
    icon: '📱',
    subcategories: ['Smartphones', 'Laptops', 'TVs', 'Audio', 'Gaming']
  },
  {
    id: 'home-appliances',
    name: 'Home Appliances',
    icon: '🏠',
    subcategories: ['Laundry', 'Kitchen', 'Cooling', 'Small Appliances']
  },
  {
    id: 'baby-kids',
    name: 'Baby & Kids',
    icon: '👶',
    subcategories: ['Baby Food', 'Diapers', 'Baby Care', 'Toys', 'Kids Clothing']
  },
  {
    id: 'health-pharmacy',
    name: 'Health & Pharmacy',
    icon: '💊',
    subcategories: ['Medicines', 'Vitamins', 'First Aid', 'Medical Devices']
  },
  {
    id: 'fashion-beauty',
    name: 'Fashion & Beauty',
    icon: '💄',
    subcategories: ['Makeup', 'Perfumes', 'Accessories', 'Clothing']
  }
];

export const naivasCategories = digitalDenCategories;
export const featuredProducts = allNaivasProducts.filter(product => product.isFeatured).slice(0, 8);
