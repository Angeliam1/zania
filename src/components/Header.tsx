
import React from 'react';
import { Search, ShoppingCart, User, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Link } from 'react-router-dom';
import MobileMenu from './MobileMenu';
import SearchWithSuggestions from './SearchWithSuggestions';
import CartDrawer from './ShoppingCart/CartDrawer';
import LoginDialog from './Auth/LoginDialog';

const Header = () => {
  return (
    <header className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="container mx-auto px-4">
        {/* Top bar */}
        <div className="flex items-center justify-between py-2 text-sm border-b">
          <div className="text-muted-foreground">
            📞 Call us: +254725333337 | 📍 Githunguri town, Kiambu County
          </div>
          <div className="text-muted-foreground">
            Free delivery within Kiambu County
          </div>
        </div>
        
        {/* Main header */}
        <div className="flex items-center justify-between py-4">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">DD</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-blue-600">Digital Den</h1>
              <p className="text-xs text-muted-foreground">Your Tech & Home Store</p>
            </div>
          </Link>

          {/* Search bar */}
          <div className="hidden md:flex flex-1 max-w-2xl mx-8">
            <div className="relative w-full">
              <Input
                placeholder="Search for electronics, appliances, beddings..."
                className="pr-12 h-12"
              />
              <Button size="sm" className="absolute right-1 top-1 h-10">
                <Search className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" className="hidden md:flex">
              <User className="w-5 h-5 mr-2" />
              Account
            </Button>
            <Button variant="ghost" size="sm" className="relative">
              <ShoppingCart className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                0
              </span>
            </Button>
            <Button variant="ghost" size="sm" className="md:hidden">
              <Menu className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="hidden md:flex py-3 space-x-8 border-t">
          <Link to="/products">
            <Button variant="ghost" className="text-blue-600 hover:text-blue-700">
              All Products
            </Button>
          </Link>
          <Button variant="ghost" className="text-blue-600 hover:text-blue-700">
            Electronics
          </Button>
          <Button variant="ghost" className="text-blue-600 hover:text-blue-700">
            Appliances
          </Button>
          <Button variant="ghost" className="text-blue-600 hover:text-blue-700">
            Groceries
          </Button>
          <Link to="/orders">
            <Button variant="ghost" className="text-blue-600 hover:text-blue-700">
              Track Orders
            </Button>
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default Header;
