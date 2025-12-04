import React, { useState } from 'react';
import { Search, ShoppingCart, User, Menu } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import CartDrawer from '@/components/ShoppingCart/CartDrawer';

const categories = [
  { name: 'All', link: '/products' },
  { name: 'Phones', link: '/products?category=Smartphones' },
  { name: 'TVs', link: '/products?category=TVs' },
  { name: 'Laptops', link: '/products?category=Laptops' },
  { name: 'Audio', link: '/products?category=Audio' },
  { name: 'Gaming', link: '/products?category=Gaming' },
  { name: 'Home', link: '/products?category=Home' },
];

const KilimallHeader = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('All');
  const [cartOpen, setCartOpen] = useState(false);
  const { items } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      {/* Main Header */}
      <header className="bg-primary sticky top-0 z-50">
        <div className="px-4 py-3">
          {/* Top Row: Logo and Icons */}
          <div className="flex items-center justify-between mb-3">
            <Link to="/" className="flex items-center gap-2">
              <span className="text-primary-foreground font-bold text-xl">Digital Den</span>
            </Link>
            
            <div className="flex items-center gap-2">
              <Link to={user ? '/profile' : '/auth'}>
                <Button variant="ghost" size="icon" className="text-primary-foreground hover:bg-primary-foreground/10">
                  <User className="h-5 w-5" />
                </Button>
              </Link>
              
              <Button 
                variant="ghost" 
                size="icon" 
                className="text-primary-foreground hover:bg-primary-foreground/10 relative"
                onClick={() => setCartOpen(true)}
              >
                <ShoppingCart className="h-5 w-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-accent text-accent-foreground text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </Button>
            </div>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="kilimall-search">
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1"
            />
            <button type="submit">
              <Search className="h-5 w-5" />
            </button>
          </form>
        </div>

        {/* Category Tabs */}
        <div className="bg-card px-4">
          <div className="category-tabs">
            {categories.map((cat) => (
              <Link
                key={cat.name}
                to={cat.link}
                className={`category-tab ${activeTab === cat.name ? 'active' : ''}`}
                onClick={() => setActiveTab(cat.name)}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </header>

      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
    </>
  );
};

export default KilimallHeader;
