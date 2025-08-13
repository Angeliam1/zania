import React, { createContext, useContext, useState, useEffect } from 'react';

interface LanguageContextType {
  language: 'en' | 'sw';
  setLanguage: (lang: 'en' | 'sw') => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations = {
  en: {
    // Navigation
    'nav.home': 'Home',
    'nav.products': 'Products',
    'nav.about': 'About',
    'nav.contact': 'Contact',
    'nav.cart': 'Cart',
    'nav.wishlist': 'Wishlist',
    'nav.account': 'Account',
    'nav.signin': 'Sign In',
    'nav.signup': 'Sign Up',
    'nav.logout': 'Logout',
    
    // Product related
    'product.addToCart': 'Add to Cart',
    'product.outOfStock': 'Out of Stock',
    'product.inStock': 'In Stock',
    'product.freeDelivery': 'FREE Delivery',
    'product.deliveredBy': 'Delivered by',
    'product.save': 'Save',
    'product.rating': 'Rating',
    'product.reviews': 'Reviews',
    'product.review': 'Review',
    'product.writeReview': 'Write a Review',
    'product.readReviews': 'Read Reviews',
    
    // Cart & Checkout
    'cart.title': 'Shopping Cart',
    'cart.empty': 'Your cart is empty',
    'cart.subtotal': 'Subtotal',
    'cart.total': 'Total',
    'cart.checkout': 'Checkout',
    'cart.remove': 'Remove',
    'cart.quantity': 'Quantity',
    
    // Orders
    'orders.title': 'My Orders',
    'orders.orderNumber': 'Order Number',
    'orders.status': 'Status',
    'orders.total': 'Total',
    'orders.date': 'Date',
    'orders.track': 'Track Order',
    'orders.noOrders': 'No orders found',
    
    // Reviews
    'reviews.title': 'Customer Reviews',
    'reviews.write': 'Write a Review',
    'reviews.rating': 'Rating',
    'reviews.comment': 'Comment',
    'reviews.submit': 'Submit Review',
    'reviews.helpful': 'Helpful',
    'reviews.verified': 'Verified Purchase',
    
    // Search & Filter
    'search.placeholder': 'Search products...',
    'filter.sortBy': 'Sort by',
    'filter.priceRange': 'Price Range',
    'filter.brand': 'Brand',
    'filter.category': 'Category',
    'filter.rating': 'Rating',
    'filter.apply': 'Apply Filters',
    'filter.clear': 'Clear',
    
    // General
    'general.loading': 'Loading...',
    'general.error': 'Error',
    'general.success': 'Success',
    'general.cancel': 'Cancel',
    'general.confirm': 'Confirm',
    'general.yes': 'Yes',
    'general.no': 'No',
    'general.save': 'Save',
    'general.edit': 'Edit',
    'general.delete': 'Delete',
    
    // Footer
    'footer.aboutUs': 'About Us',
    'footer.customerService': 'Customer Service',
    'footer.followUs': 'Follow Us',
    'footer.newsletter': 'Newsletter',
    'footer.allRightsReserved': 'All rights reserved',
    
    // Live Chat
    'chat.title': 'Customer Support',
    'chat.typing': 'Typing...',
    'chat.send': 'Send',
    'chat.startChat': 'Start Chat',
    'chat.endChat': 'End Chat',
    'chat.placeholder': 'Type your message...',
  },
  sw: {
    // Navigation
    'nav.home': 'Nyumbani',
    'nav.products': 'Bidhaa',
    'nav.about': 'Kuhusu',
    'nav.contact': 'Wasiliana',
    'nav.cart': 'Kikapu',
    'nav.wishlist': 'Orodha ya Matakwa',
    'nav.account': 'Akaunti',
    'nav.signin': 'Ingia',
    'nav.signup': 'Jisajili',
    'nav.logout': 'Toka',
    
    // Product related
    'product.addToCart': 'Ongeza kwenye Kikapu',
    'product.outOfStock': 'Haijapatikana',
    'product.inStock': 'Inapatikana',
    'product.freeDelivery': 'Uwasilishaji wa BURE',
    'product.deliveredBy': 'Itatuwa mnamo',
    'product.save': 'Okoa',
    'product.rating': 'Ukadiriaji',
    'product.reviews': 'Maoni',
    'product.review': 'Tathmini',
    'product.writeReview': 'Andika Tathmini',
    'product.readReviews': 'Soma Maoni',
    
    // Cart & Checkout
    'cart.title': 'Kikapu cha Ununuzi',
    'cart.empty': 'Kikapu chako hakina kitu',
    'cart.subtotal': 'Jumla Ndogo',
    'cart.total': 'Jumla',
    'cart.checkout': 'Maliza Ununuzi',
    'cart.remove': 'Ondoa',
    'cart.quantity': 'Idadi',
    
    // Orders
    'orders.title': 'Maagizo Yangu',
    'orders.orderNumber': 'Nambari ya Agizo',
    'orders.status': 'Hali',
    'orders.total': 'Jumla',
    'orders.date': 'Tarehe',
    'orders.track': 'Fuatilia Agizo',
    'orders.noOrders': 'Hakuna maagizo yaliyopatikana',
    
    // Reviews
    'reviews.title': 'Maoni ya Wateja',
    'reviews.write': 'Andika Tathmini',
    'reviews.rating': 'Ukadiriaji',
    'reviews.comment': 'Maoni',
    'reviews.submit': 'Wasilisha Tathmini',
    'reviews.helpful': 'Inasaidia',
    'reviews.verified': 'Ununuzi Uliothibitishwa',
    
    // Search & Filter
    'search.placeholder': 'Tafuta bidhaa...',
    'filter.sortBy': 'Panga kwa',
    'filter.priceRange': 'Miwani ya Bei',
    'filter.brand': 'Chapa',
    'filter.category': 'Jamii',
    'filter.rating': 'Ukadiriaji',
    'filter.apply': 'Tumia Vichuja',
    'filter.clear': 'Futa',
    
    // General
    'general.loading': 'Inapakia...',
    'general.error': 'Hitilafu',
    'general.success': 'Mafanikio',
    'general.cancel': 'Ghairi',
    'general.confirm': 'Thibitisha',
    'general.yes': 'Ndiyo',
    'general.no': 'Hapana',
    'general.save': 'Hifadhi',
    'general.edit': 'Hariri',
    'general.delete': 'Futa',
    
    // Footer
    'footer.aboutUs': 'Kuhusu Sisi',
    'footer.customerService': 'Huduma kwa Wateja',
    'footer.followUs': 'Tufuate',
    'footer.newsletter': 'Jarida la Habari',
    'footer.allRightsReserved': 'Haki zote zimehifadhiwa',
    
    // Live Chat
    'chat.title': 'Msaada wa Wateja',
    'chat.typing': 'Anaandika...',
    'chat.send': 'Tuma',
    'chat.startChat': 'Anza Mazungumzo',
    'chat.endChat': 'Maliza Mazungumzo',
    'chat.placeholder': 'Andika ujumbe wako...',
  }
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<'en' | 'sw'>(() => {
    const saved = localStorage.getItem('digitalden-language');
    return (saved as 'en' | 'sw') || 'en';
  });

  useEffect(() => {
    localStorage.setItem('digitalden-language', language);
  }, [language]);

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};