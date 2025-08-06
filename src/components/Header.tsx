
import React from 'react';
import { Search, ShoppingCart, User, Menu, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import MobileMenu from './MobileMenu';
import SearchWithSuggestions from './SearchWithSuggestions';
import CartDrawer from './ShoppingCart/CartDrawer';
import LoginDialog from './Auth/LoginDialog';

const Header = () => {
  const { user } = useAuth();
  return (
    <header className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="container mx-auto px-4">
        {/* Top bar */}
        <div className="flex items-center justify-between py-2 text-sm border-b bg-blue-50">
          <div className="text-muted-foreground">
            📞 Call us: +254725333337 | 📍 Delivering to: Githunguri town, Kiambu County
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-green-600 font-semibold">💳 Wallet: KSH 0.00</div>
            <div className="text-blue-600 font-semibold">💖 Saved Items: 0</div>
            <div className="text-muted-foreground">Free delivery within Kiambu County</div>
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
              <h1 className="text-2xl font-black text-blue-600">Digital Den</h1>
              <p className="text-xs text-muted-foreground font-medium">Your Tech & Home Store</p>
            </div>
          </Link>

          {/* Search bar - More prominent */}
          <div className="hidden md:flex flex-1 max-w-3xl mx-8">
            <div className="w-full relative">
              <SearchWithSuggestions />
              <div className="absolute -bottom-1 left-0 text-xs text-blue-600 font-medium">
                🔥 Trending: iPhone 15, MacBook Air, Smart TV
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-4">
            <LoginDialog />
            <CartDrawer />
            <MobileMenu />
          </div>
        </div>

        {/* Navigation */}
        <nav className="hidden md:flex py-3 space-x-8 border-t">
          <Link to="/products">
            <Button variant="ghost" className="text-blue-600 hover:text-blue-700">
              All Products
            </Button>
          </Link>
          <Link to="/products?category=Electronics">
            <Button variant="ghost" className="text-blue-600 hover:text-blue-700">
              Electronics
            </Button>
          </Link>
          <Link to="/products?category=Appliances">
            <Button variant="ghost" className="text-blue-600 hover:text-blue-700">
              Appliances
            </Button>
          </Link>
          <Link to="/products?category=Beddings">
            <Button variant="ghost" className="text-blue-600 hover:text-blue-700">
              Beddings
            </Button>
          </Link>
          <Link to="/deals">
            <Button variant="ghost" className="text-blue-600 hover:text-blue-700">
              Deals
            </Button>
          </Link>
          <Link to="/compare">
            <Button variant="ghost" className="text-blue-600 hover:text-blue-700">
              Compare
            </Button>
          </Link>
          <Link to="/orders">
            <Button variant="ghost" className="text-blue-600 hover:text-blue-700">
              Track Orders
            </Button>
          </Link>
          {user && (
            <Link to="/admin">
              <Button variant="ghost" className="text-red-600 hover:text-red-700 flex items-center space-x-1">
                <Shield className="h-4 w-4" />
                <span>Admin</span>
              </Button>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
