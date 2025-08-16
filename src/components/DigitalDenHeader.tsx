import React, { useState, useEffect } from 'react';
import { Menu, X, ChevronRight, User, Heart, ShoppingCart, Phone, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { digitalDenCategories } from '@/data/digitalDenProducts';
import SearchWithSuggestions from './SearchWithSuggestions';
import LocationSelector from './LocationSelector';
import CartDrawer from './ShoppingCart/CartDrawer';
import UserAccountButton from './Auth/UserAccountButton';
import LanguageSwitcher from './LanguageSwitcher';
import ThemeSwitcher from './ThemeSwitcher';
import { useLanguage } from '@/context/LanguageContext';

const DigitalDenHeader = () => {
  const { user } = useAuth();
  const { items } = useCart();
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      {/* Top Bar - Microless Style */}
      <div className="bg-gray-50 border-b border-gray-200 py-2 text-sm">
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
      <header className="bg-white shadow-sm sticky top-0 z-50 border-b border-gray-200">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between py-4">
            {/* Logo - Clickable Home Button */}
            <a href="https://www.digitalden.co.ke" className="flex items-center space-x-2 hover:opacity-80 transition-opacity">
              <div className="w-10 h-10 bg-primary rounded flex items-center justify-center">
                <span className="text-white font-bold text-lg">DD</span>
              </div>
              <div>
                <h1 className="text-xl font-black text-gray-900 hover:text-primary transition-colors">Digital Den</h1>
                <p className="text-xs text-gray-500 hidden sm:block">Electronics Store</p>
              </div>
            </a>

            {/* Search Bar - Prominent Microless Style */}
            <div className="hidden md:flex flex-1 max-w-2xl mx-8">
              <div className="w-full relative">
                <SearchWithSuggestions />
              </div>
            </div>

            {/* Right Actions - Enhanced */}
            <div className="flex items-center space-x-3">
              {/* Account - Enhanced with Balance and Dropdown */}
              <div className="hidden md:block">
                <UserAccountButton />
              </div>

              {/* Wishlist */}
              <Button variant="ghost" size="sm" className="hidden md:flex flex-col text-xs text-gray-600 hover:text-primary h-12 w-12">
                <Heart className="w-5 h-5 mb-1" />
                <span>{t('nav.wishlist')}</span>
              </Button>

              {/* Mobile Account Button */}
              <div className="md:hidden">
                <UserAccountButton />
              </div>

              {/* Cart */}
              <CartDrawer />

              {/* Mobile Menu */}
              <Sheet open={isOpen} onOpenChange={setIsOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="sm" className="md:hidden">
                    <Menu className="w-5 h-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80 p-0">
                  <MicrolessMobileMenu onClose={() => setIsOpen(false)} />
                </SheetContent>
              </Sheet>
            </div>
          </div>

          {/* Categories Navigation - Clean Horizontal */}
          <nav className="hidden lg:flex py-3 border-t border-gray-100 space-x-8 overflow-x-auto">
            {digitalDenCategories.slice(0, 8).map((category) => (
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
                  <span className="text-base">{category.icon}</span>
                  <span className="font-medium text-sm">{category.name}</span>
                </Link>

                {/* Simple Dropdown */}
                {activeCategory === category.id && (
                  <div className="absolute top-full left-0 w-64 bg-white shadow-lg border border-gray-200 rounded-lg mt-1 p-4 z-50">
                    <div className="space-y-2">
                      {category.subcategories.slice(0, 6).map((subcategory) => (
                        <Link
                          key={subcategory}
                          to={`/products?category=${category.name}&subcategory=${subcategory}`}
                          className="block text-sm text-gray-600 hover:text-primary hover:bg-gray-50 p-2 rounded transition-colors"
                        >
                          {subcategory}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </nav>
        </div>

        {/* Mobile Search */}
        <div className="md:hidden px-4 pb-4">
          <SearchWithSuggestions />
        </div>
      </header>
    </>
  );
};

const MicrolessMobileMenu = ({ onClose }: { onClose: () => void }) => {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  return (
    <div className="h-full bg-white">
      <div className="p-4 border-b flex justify-between items-center bg-gray-50">
        <h2 className="text-lg font-semibold text-gray-900">Categories</h2>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="w-5 h-5" />
        </Button>
      </div>
      
      <div className="p-4 space-y-1">
        {digitalDenCategories.map((category) => (
          <div key={category.id}>
            <div
              className="flex items-center justify-between py-3 cursor-pointer hover:bg-gray-50 rounded-lg px-2"
              onClick={() => setActiveCategory(activeCategory === category.id ? null : category.id)}
            >
              <div className="flex items-center space-x-3">
                <span className="text-lg">{category.icon}</span>
                <span className="font-medium text-gray-900">{category.name}</span>
              </div>
              <ChevronRight className={`w-4 h-4 transition-transform text-gray-400 ${activeCategory === category.id ? 'rotate-90' : ''}`} />
            </div>
            
            {activeCategory === category.id && (
              <div className="ml-8 space-y-1 pb-2">
                {category.subcategories.map((subcategory) => (
                  <Link
                    key={subcategory}
                    to={`/products?category=${category.name}&subcategory=${subcategory}`}
                    className="block py-2 text-sm text-gray-600 hover:text-primary"
                    onClick={onClose}
                  >
                    {subcategory}
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default DigitalDenHeader;