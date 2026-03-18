import React, { useState } from 'react';
import { ShoppingCart, User, Search, Package, ChevronDown } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import CartDrawer from '@/components/ShoppingCart/CartDrawer';
import SearchWithSuggestions from '@/components/SearchWithSuggestions';
import zaniaLogo from '@/assets/zania-logo-new.png';

const desktopCategories = [
  { name: 'Electronics', link: '/products?category=Electronics' },
  { name: 'Phones & Tablets', link: '/products?category=Smartphones' },
  { name: 'Home & Living', link: '/products?category=Home' },
  { name: 'Fashion', link: '/products?category=Fashion' },
  { name: 'TVs & Audio', link: '/products?category=TVs' },
  { name: 'Computing', link: '/products?category=Laptops' },
  { name: 'Gaming', link: '/products?category=Gaming' },
  { name: 'Deals & Offers', link: '/deals' },
  { name: 'Flash Sales', link: '/deals' },
];

const KilimallHeader = () => {
  const [cartOpen, setCartOpen] = useState(false);
  const { items } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <header className="bg-primary sticky top-0 z-50">
        {/* Main header row */}
        <div className="container mx-auto px-3 md:px-4">
          {/* Mobile layout */}
          <div className="flex md:hidden items-center gap-2 py-2.5">
            <Link to="/" className="shrink-0">
              <img src={zaniaLogo} alt="ZANIA" className="h-7 w-auto object-contain" />
            </Link>
            <div className="flex-1">
              <SearchWithSuggestions />
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10 h-9 w-9 shrink-0"
              onClick={() => setCartOpen(true)}
            >
              <div className="relative">
                <ShoppingCart className="h-5 w-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-2.5 bg-accent text-accent-foreground text-[9px] font-black rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center">
                    {totalItems > 99 ? '99+' : totalItems}
                  </span>
                )}
              </div>
            </Button>
          </div>

          {/* Desktop layout */}
          <div className="hidden md:flex items-center gap-4 py-3">
            <Link to="/" className="shrink-0">
              <img src={zaniaLogo} alt="ZANIA" className="h-9 w-auto object-contain" />
            </Link>

            <div className="flex-1 max-w-2xl">
              <SearchWithSuggestions />
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <Link to={user ? '/profile' : '/auth'}>
                <Button variant="ghost" className="text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10 gap-1.5 h-10 px-3">
                  <User className="h-5 w-5" />
                  <span className="text-xs font-medium">{user ? 'Account' : 'Login'}</span>
                </Button>
              </Link>
              <Link to="/orders">
                <Button variant="ghost" className="text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10 gap-1.5 h-10 px-3">
                  <Package className="h-5 w-5" />
                  <span className="text-xs font-medium">Orders</span>
                </Button>
              </Link>
              <Button
                variant="ghost"
                className="text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10 gap-1.5 h-10 px-3 relative"
                onClick={() => setCartOpen(true)}
              >
                <ShoppingCart className="h-5 w-5" />
                <span className="text-xs font-medium">Cart</span>
                {totalItems > 0 && (
                  <span className="absolute top-0.5 right-0.5 bg-accent text-accent-foreground text-[9px] font-black rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center">
                    {totalItems > 99 ? '99+' : totalItems}
                  </span>
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Desktop category nav bar */}
        <div className="hidden md:block bg-primary/90 border-t border-primary-foreground/10">
          <div className="container mx-auto px-4">
            <div className="flex items-center gap-0.5 overflow-x-auto scrollbar-hide">
              {desktopCategories.map((cat) => (
                <Link
                  key={cat.name}
                  to={cat.link}
                  className="whitespace-nowrap px-3.5 py-2 text-xs font-medium text-primary-foreground/70 hover:text-accent hover:bg-primary-foreground/5 transition-colors rounded-md"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </header>

      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
    </>
  );
};

export default KilimallHeader;
