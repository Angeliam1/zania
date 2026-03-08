import React, { useState, useEffect } from 'react';
import { Menu, X, ChevronRight, User, Heart, ShoppingCart, Phone, Truck } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useCategories } from '@/hooks/useCategories';
import AdvancedSearchBar from './Products/AdvancedSearchBar';
import LocationSelector from './LocationSelector';
import CartDrawer from './ShoppingCart/CartDrawer';
import UserAccountButton from './Auth/UserAccountButton';
import LanguageSwitcher from './LanguageSwitcher';
import ThemeSwitcher from './ThemeSwitcher';
import WishlistNotificationsDropdown from './Wishlist/WishlistNotificationsDropdown';
import { useLanguage } from '@/context/LanguageContext';
import digitalDenLogo from '@/assets/digital-den-logo.png';

const DigitalDenHeader = () => {
  const { user } = useAuth();
  const location = useLocation();
  const { items } = useCart();
  const { t } = useLanguage();
  const { categories } = useCategories();
  const [isOpen, setIsOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      {/* Mobile-Only Sticky Brand Header - App-like status bar style */}
      <div className="lg:hidden sticky top-0 z-[60]">
        <Link to="/" className="bg-primary block">
          <div className="py-3 px-4 flex items-center justify-center">
            <h1 className="text-lg font-bold text-primary-foreground tracking-tight">
              Digital Den
            </h1>
            <span className="text-primary-foreground/60 text-xs ml-2">|</span>
            <p className="text-primary-foreground/70 text-xs ml-2">
              Your Tech Sanctuary
            </p>
          </div>
        </Link>
        {/* Mobile Search - App style */}
        <div className="bg-primary/95 px-3 pb-3">
          <div className="relative">
            <SearchWithSuggestions />
          </div>
        </div>
      </div>

      {/* Top Bar - Microless Style */}
      <div className="bg-gray-50 border-b border-gray-200 py-2 text-sm hidden lg:block">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <div className="flex items-center space-x-6">
            <LocationSelector compact />
            <div className="hidden md:flex items-center text-gray-600">
              <Phone className="w-4 h-4 mr-1" />
              <span>+254725333337</span>
            </div>
            <div className="hidden lg:flex items-center text-gray-600">
              <Truck className="w-4 h-4 mr-1" />
              <span>Free delivery above KSh 2000</span>
            </div>
          </div>
          <div className="flex items-center space-x-4 text-gray-600">
            <span className="hidden md:block hover:text-primary cursor-pointer">{t('orders.track')}</span>
            <span className="hidden md:block hover:text-primary cursor-pointer">Help</span>
            <ThemeSwitcher />
            <LanguageSwitcher />
          </div>
        </div>
      </div>

      {/* Main Header - Clean Microless Design */}
      <header className="bg-white shadow-sm lg:sticky lg:top-0 z-50 border-b border-gray-200">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between py-4">
            {/* Logo - Digital Den Logo - Desktop Only */}
            <Link to="/" className="hidden lg:flex items-center hover:opacity-80 transition-opacity">
              <img 
                src={digitalDenLogo} 
                alt="Digital Den - Electronics Store" 
                className="h-14 w-auto object-contain"
              />
            </Link>

            {/* Search Bar - Prominent Microless Style */}
            <div className="hidden md:flex flex-1 max-w-2xl mx-8">
              <div className="w-full relative">
                <SearchWithSuggestions />
              </div>
            </div>

            {/* Right Actions - Enhanced */}
            <div className="flex items-center space-x-3">
              {/* Account - Enhanced with Balance and Dropdown - Desktop Only */}
              <div className="hidden md:block">
                <UserAccountButton />
              </div>

              {/* Wishlist */}
              <Link to="/profile?tab=wishlist">
                <Button variant="ghost" size="sm" className="hidden md:flex flex-col text-xs text-gray-600 hover:text-primary h-12 w-12">
                  <Heart className="w-5 h-5 mb-1" />
                  <span>{t('nav.wishlist')}</span>
                </Button>
              </Link>

              {/* Wishlist Notifications */}
              <div className="hidden md:block">
                <WishlistNotificationsDropdown />
              </div>

              {/* Cart - Desktop Only */}
              <div className="hidden md:block">
                <CartDrawer />
              </div>
            </div>
          </div>

          {/* Categories Navigation - Clean Horizontal */}
          <nav className="hidden lg:flex py-3 border-t border-gray-100 space-x-8 overflow-x-auto">
            {categories.slice(0, 8).map((category) => (
              <div
                key={category.id}
                className="relative group"
                onMouseEnter={() => setActiveCategory(category.id)}
                onMouseLeave={() => setActiveCategory(null)}
              >
                <Link
                  to={`/products?category=${category.name}`}
                  className="flex items-center space-x-2 text-gray-700 hover:text-primary whitespace-nowrap py-2 transition-colors"
                >
                  <span className="text-base">🛍️</span>
                  <span className="font-medium text-sm">{category.name}</span>
                </Link>
              </div>
            ))}
          </nav>
        </div>

      </header>

      {/* Mobile Sticky Bottom Navigation - App-like with active indicators */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-[60] bg-card/98 backdrop-blur-xl border-t border-border/50 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div className="flex justify-around items-center py-1 pb-[max(0.25rem,env(safe-area-inset-bottom))]">
          <Link to="/" className={cn(
            "flex flex-col items-center py-2 px-3 min-w-[56px] transition-all duration-200",
            location.pathname === '/' ? "text-primary" : "text-muted-foreground"
          )}>
            <div className={cn(
              "p-1 rounded-2xl transition-all duration-200",
              location.pathname === '/' && "bg-primary/10"
            )}>
              <svg className="w-5 h-5" fill={location.pathname === '/' ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={location.pathname === '/' ? 0 : 2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </div>
            <span className="text-[10px] font-semibold mt-0.5">Home</span>
          </Link>
          
          <Link to="/products" className={cn(
            "flex flex-col items-center py-2 px-3 min-w-[56px] transition-all duration-200",
            location.pathname === '/products' ? "text-primary" : "text-muted-foreground"
          )}>
            <div className={cn(
              "p-1 rounded-2xl transition-all duration-200",
              location.pathname === '/products' && "bg-primary/10"
            )}>
              <svg className="w-5 h-5" fill={location.pathname === '/products' ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={location.pathname === '/products' ? 0 : 2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <span className="text-[10px] font-semibold mt-0.5">{t('nav.products')}</span>
          </Link>

          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <button className="flex flex-col items-center py-2 px-3 min-w-[56px] text-muted-foreground transition-all duration-200">
                <div className="p-1 rounded-2xl">
                  <Menu className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-semibold mt-0.5">Categories</span>
              </button>
            </SheetTrigger>
            <SheetContent side="bottom" className="h-[70vh] rounded-t-3xl p-0">
              <MicrolessMobileMenu onClose={() => setIsOpen(false)} />
            </SheetContent>
          </Sheet>

          {/* Cart - Mobile */}
          <CartDrawer mobileView={true} />

          <Link to={user ? "/profile" : "/auth"} className={cn(
            "flex flex-col items-center py-2 px-3 min-w-[56px] transition-all duration-200",
            (location.pathname === '/profile' || location.pathname === '/auth') ? "text-primary" : "text-muted-foreground"
          )}>
            <div className={cn(
              "p-1 rounded-2xl transition-all duration-200",
              (location.pathname === '/profile' || location.pathname === '/auth') && "bg-primary/10"
            )}>
              <User className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-semibold mt-0.5">{t('nav.account')}</span>
          </Link>
        </div>
      </nav>
    </>
  );
};

const MicrolessMobileMenu = ({ onClose }: { onClose: () => void }) => {
  const { categories } = useCategories();

  return (
    <div className="h-full bg-white">
      <div className="p-4 border-b flex justify-between items-center bg-gray-50">
        <h2 className="text-lg font-semibold text-gray-900">Categories</h2>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="w-5 h-5" />
        </Button>
      </div>
      
      <div className="p-4 space-y-1">
        {categories.map((category) => (
          <div key={category.id}>
            <Link
              to={`/products?category=${category.name}`}
              className="flex items-center space-x-3 py-3 cursor-pointer hover:bg-gray-50 rounded-lg px-2"
              onClick={onClose}
            >
              <span className="text-lg">🛍️</span>
              <span className="font-medium text-gray-900">{category.name}</span>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DigitalDenHeader;