import React, { useState, useEffect } from 'react';
import { Menu, X, ChevronRight, MapPin, User, Heart, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { naivasCategories } from '@/data/naivasProducts';

const DigitalDenMegaMenu = () => {
  const { user } = useAuth();
  const { items } = useCart();
  const [isOpen, setIsOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      {/* Top Bar */}
      <div className="bg-blue-600 text-white py-2 text-sm">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <span className="flex items-center">
              <MapPin className="w-4 h-4 mr-1" />
              Delivering to: Kiambu County
            </span>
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
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">DD</span>
              </div>
              <div>
                <h1 className="text-2xl font-black text-blue-600">Digital Den</h1>
                <p className="text-xs text-gray-600 font-medium">Your Tech & Home Store</p>
              </div>
            </Link>

            {/* Search Bar */}
            <div className="hidden md:flex flex-1 max-w-2xl mx-8">
              <div className="w-full relative">
                <input
                  type="text"
                  placeholder="Search for products, brands, categories..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <Button className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-blue-600 hover:bg-blue-700">
                  Search
                </Button>
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center space-x-4">
              {/* Location */}
              <div className="hidden lg:flex items-center text-sm">
                <MapPin className="w-4 h-4 text-blue-600 mr-1" />
                <span>Kiambu</span>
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
              <Button variant="ghost" size="sm" className="relative">
                <ShoppingCart className="w-5 h-5" />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {itemCount}
                  </span>
                )}
              </Button>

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
            {naivasCategories.slice(0, 10).map((category) => (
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
                  <span className="text-lg">{category.icon}</span>
                  <span className="font-medium">{category.name}</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>

                {/* Mega Menu Dropdown */}
                {activeCategory === category.id && (
                  <div className="absolute top-full left-0 w-80 bg-white shadow-xl border rounded-lg mt-2 p-6 z-50">
                    <h3 className="font-bold text-lg text-blue-600 mb-4">{category.name}</h3>
                    <div className="grid grid-cols-1 gap-2">
                      {category.subcategories.map((subcategory) => (
                        <Link
                          key={subcategory}
                          to={`/products?category=${category.name}&subcategory=${subcategory}`}
                          className="text-gray-600 hover:text-blue-600 hover:bg-blue-50 p-2 rounded transition-colors"
                        >
                          {subcategory}
                        </Link>
                      ))}
                    </div>
                    <div className="mt-4 pt-4 border-t">
                      <Link
                        to={`/products?category=${category.name}`}
                        className="text-blue-600 font-medium hover:underline"
                      >
                        View All {category.name} →
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </nav>
        </div>
      </header>
    </>
  );
};

const DigitalDenMobileMenu = ({ onClose }: { onClose: () => void }) => {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  return (
    <div className="h-full bg-white">
      <div className="p-4 border-b flex justify-between items-center">
        <h2 className="text-xl font-bold text-blue-600">Categories</h2>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="w-5 h-5" />
        </Button>
      </div>
      
      <div className="p-4 space-y-2">
        {naivasCategories.map((category) => (
          <div key={category.id}>
            <div
              className="flex items-center justify-between py-3 cursor-pointer hover:bg-gray-50 rounded"
              onClick={() => setActiveCategory(activeCategory === category.id ? null : category.id)}
            >
              <div className="flex items-center space-x-3">
                <span className="text-lg">{category.icon}</span>
                <span className="font-medium">{category.name}</span>
              </div>
              <ChevronRight className={`w-4 h-4 transition-transform ${activeCategory === category.id ? 'rotate-90' : ''}`} />
            </div>
            
            {activeCategory === category.id && (
              <div className="ml-6 space-y-1">
                {category.subcategories.map((subcategory) => (
                  <Link
                    key={subcategory}
                    to={`/products?category=${category.name}&subcategory=${subcategory}`}
                    className="block py-2 text-gray-600 hover:text-blue-600"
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

export default DigitalDenMegaMenu;