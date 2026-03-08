import React, { useState } from 'react';
import { Search, ShoppingCart, User, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import CartDrawer from '@/components/ShoppingCart/CartDrawer';
import SearchWithSuggestions from '@/components/SearchWithSuggestions';
import MegaMenu from '@/components/MegaMenu';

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
  const [activeTab, setActiveTab] = useState('All');
  const [cartOpen, setCartOpen] = useState(false);
  const { items } = useCart();
  const { user } = useAuth();

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <header className="bg-primary sticky top-0 z-50">
        <div className="px-4 py-3 space-y-3">
          {/* Top Row */}
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-primary-foreground/15 rounded-lg flex items-center justify-center backdrop-blur-sm">
                <span className="text-primary-foreground font-black text-sm">DD</span>
              </div>
              <div className="flex flex-col">
                <span className="text-primary-foreground font-bold text-lg leading-none tracking-tight">Digital Den</span>
                <span className="text-primary-foreground/60 text-[10px] font-medium tracking-widest uppercase">Electronics • Kenya</span>
              </div>
            </Link>
            
            <div className="flex items-center gap-1">
              {/* Desktop Mega Menu */}
              <div className="hidden lg:block">
                <MegaMenu />
              </div>
              
              <Link to={user ? '/profile' : '/auth'}>
                <Button variant="ghost" size="icon" className="text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10 rounded-xl h-10 w-10">
                  <User className="h-5 w-5" />
                </Button>
              </Link>
              
              <Button 
                variant="ghost" 
                size="icon" 
                className="text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10 relative rounded-xl h-10 w-10"
                onClick={() => setCartOpen(true)}
              >
                <ShoppingCart className="h-5 w-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-accent text-accent-foreground text-[10px] font-bold rounded-full h-5 min-w-[20px] px-1 flex items-center justify-center shadow-lg animate-scale-in">
                    {totalItems > 99 ? '99+' : totalItems}
                  </span>
                )}
              </Button>
            </div>
          </div>

          {/* Search Bar - Enhanced with autocomplete */}
          <SearchWithSuggestions />
        </div>

        {/* Category Tabs */}
        <div className="bg-card border-t border-border/50">
          <div className="flex gap-1.5 overflow-x-auto px-4 py-2 scrollbar-hide">
            {categories.map((cat) => (
              <Link
                key={cat.name}
                to={cat.link}
                className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200 ${
                  activeTab === cat.name
                    ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25'
                    : 'bg-muted/60 text-foreground/70 hover:bg-primary/10 hover:text-primary'
                }`}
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
