import React, { useState, useEffect } from 'react';
import { Menu, X, ChevronRight, MapPin, User, Heart, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useCategories } from '@/hooks/useCategories';
import SearchWithSuggestions from './SearchWithSuggestions';
import LocationSelector from './LocationSelector';
import CartDrawer from './ShoppingCart/CartDrawer';

const DigitalDenMegaMenu = () => {
  const { user } = useAuth();
  const { items } = useCart();
  const { categories } = useCategories();
  const [isOpen, setIsOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      {/* Top Bar */}
      <div className="bg-blue-600 text-white py-2 text-sm">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <LocationSelector compact />
            <span>📞 Call us: +254725333337</span>
          </div>
          <div className="flex items-center space-x-4">
            <span>Track Your Order</span>
            <span>Customer Care</span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between py-4">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-primary to-primary/80 rounded-lg flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-xl">Z</span>
              </div>
              <div>
                <h1 className="text-2xl font-black text-primary">ZANIA</h1>
                <p className="text-xs text-muted-foreground font-medium">Your Smart Marketplace</p>
              </div>
            </Link>

            {/* Search Bar */}
            <div className="hidden md:flex flex-1 max-w-2xl mx-8">
              <SearchWithSuggestions />
            </div>

            {/* Right Actions */}
            <div className="flex items-center space-x-4">
              {/* Location */}
              <div className="hidden lg:flex">
                <LocationSelector compact />
              </div>

              {/* Account */}
              <Link to="/auth" className="flex items-center text-sm hover:text-blue-600">
                <User className="w-5 h-5 mr-1" />
                <span className="hidden md:block">{user ? 'Account' : 'Sign In'}</span>
              </Link>

              {/* Wishlist */}
              <Button variant="ghost" size="sm" className="relative">
                <Heart className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                  0
                </span>
              </Button>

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
                  <DigitalDenMobileMenu onClose={() => setIsOpen(false)} />
                </SheetContent>
              </Sheet>
            </div>
          </div>

          {/* Categories Navigation */}
          <nav className="hidden lg:flex py-3 border-t border-gray-200 space-x-8 overflow-x-auto">
            {categories.slice(0, 10).map((category) => (
              <div
                key={category.id}
                className="relative group"
                onMouseEnter={() => setActiveCategory(category.id)}
                onMouseLeave={() => setActiveCategory(null)}
              >
                <Link
                  to={`/products?category=${category.name}`}
                  className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 whitespace-nowrap py-2"
                >
                  <span className="text-lg">🛍️</span>
                  <span className="font-medium">{category.name}</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </nav>
        </div>
      </header>
    </>
  );
};

const DigitalDenMobileMenu = ({ onClose }: { onClose: () => void }) => {
  const { categories } = useCategories();

  return (
    <div className="h-full bg-white">
      <div className="p-4 border-b flex justify-between items-center">
        <h2 className="text-xl font-bold text-blue-600">Categories</h2>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="w-5 h-5" />
        </Button>
      </div>
      
      <div className="p-4 space-y-2">
        {categories.map((category) => (
          <div key={category.id}>
            <Link
              to={`/products?category=${category.name}`}
              className="flex items-center space-x-3 py-3 cursor-pointer hover:bg-gray-50 rounded"
              onClick={onClose}
            >
              <span className="text-lg">🛍️</span>
              <span className="font-medium">{category.name}</span>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DigitalDenMegaMenu;