import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Grid3X3, User, ShoppingCart, Store } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import CartDrawer from '@/components/ShoppingCart/CartDrawer';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useCategories } from '@/hooks/useCategories';

const MarketplaceBottomNav = () => {
  const location = useLocation();
  const { items } = useCart();
  const { user } = useAuth();
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { categories } = useCategories();
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const isActive = (path: string) => location.pathname === path;

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border/50 z-50 md:hidden">
        <div className="flex items-center justify-around h-12 pb-[env(safe-area-inset-bottom)]">
          <Link to="/" className={`flex flex-col items-center gap-0.5 px-2 py-1 ${isActive('/') ? 'text-accent' : 'text-muted-foreground'}`}>
            <Home className="w-5 h-5" />
            <span className="text-[9px] font-semibold">Home</span>
          </Link>

          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <button className="flex flex-col items-center gap-0.5 px-2 py-1 text-muted-foreground">
                <Grid3X3 className="w-5 h-5" />
                <span className="text-[9px] font-semibold">Categories</span>
              </button>
            </SheetTrigger>
            <SheetContent side="bottom" className="h-[65vh] rounded-t-2xl">
              <SheetHeader>
                <SheetTitle className="text-sm font-bold">All Categories</SheetTitle>
              </SheetHeader>
              <div className="grid grid-cols-3 gap-2 mt-3 overflow-y-auto max-h-[calc(65vh-60px)]">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/products/category/${encodeURIComponent(cat.name)}`}
                    onClick={() => setMenuOpen(false)}
                    className="flex flex-col items-center p-2.5 bg-muted/30 rounded-lg hover:bg-accent/5 transition-all border border-border/20"
                  >
                    {cat.image_url ? (
                      <img src={cat.image_url} alt={cat.name} className="w-9 h-9 object-cover rounded mb-1.5" />
                    ) : (
                      <div className="w-9 h-9 bg-accent/10 rounded flex items-center justify-center mb-1.5">
                        <Grid3X3 className="w-4 h-4 text-accent" />
                      </div>
                    )}
                    <span className="text-[10px] font-medium text-center line-clamp-2">{cat.name}</span>
                  </Link>
                ))}
              </div>
            </SheetContent>
          </Sheet>

          <Link to="/sell" className={`flex flex-col items-center gap-0.5 px-2 py-1 ${isActive('/sell') ? 'text-accent' : 'text-muted-foreground'}`}>
            <Store className="w-5 h-5" />
            <span className="text-[9px] font-semibold">Sell</span>
          </Link>

          <button onClick={() => setCartOpen(true)} className="flex flex-col items-center gap-0.5 px-2 py-1 text-muted-foreground relative">
            <ShoppingCart className="w-5 h-5" />
            {totalItems > 0 && (
              <span className="absolute top-0 right-0 bg-accent text-accent-foreground text-[8px] font-black rounded-full h-3.5 min-w-[14px] px-0.5 flex items-center justify-center">
                {totalItems > 99 ? '99+' : totalItems}
              </span>
            )}
            <span className="text-[9px] font-semibold">Cart</span>
          </button>

          <Link to={user ? '/profile' : '/auth'} className={`flex flex-col items-center gap-0.5 px-2 py-1 ${isActive('/profile') || isActive('/auth') ? 'text-accent' : 'text-muted-foreground'}`}>
            <User className="w-5 h-5" />
            <span className="text-[9px] font-semibold">Account</span>
          </Link>
        </div>
      </nav>

      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
    </>
  );
};

export default MarketplaceBottomNav;
