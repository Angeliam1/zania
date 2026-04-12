import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Grid3X3, User, ShoppingCart, Package } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import CartDrawer from '@/components/ShoppingCart/CartDrawer';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useCategories } from '@/hooks/useCategories';

const KilimallBottomNav = () => {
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
      <nav className="fixed bottom-0 left-0 right-0 bg-card/98 backdrop-blur-lg border-t border-border/40 z-50 md:hidden shadow-[0_-2px_10px_rgba(0,0,0,0.08)]">
        <div className="flex items-center justify-around h-14 pb-[env(safe-area-inset-bottom)]">
          <Link to="/" className={`flex flex-col items-center gap-0.5 min-w-[56px] py-1.5 ${isActive('/') ? 'text-accent' : 'text-muted-foreground'}`}>
            <div className={`p-1 rounded-xl ${isActive('/') ? 'bg-accent/10' : ''}`}>
              <Home className="w-[22px] h-[22px]" />
            </div>
            <span className="text-[10px] font-semibold">{isActive('/') ? '●' : 'Home'}</span>
          </Link>

          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <button className="flex flex-col items-center gap-0.5 min-w-[56px] py-1.5 text-muted-foreground touch-manipulation">
                <div className="p-1 rounded-xl">
                  <Grid3X3 className="w-[22px] h-[22px]" />
                </div>
                <span className="text-[10px] font-semibold">Categories</span>
              </button>
            </SheetTrigger>
            <SheetContent side="bottom" className="h-[70vh] rounded-t-3xl">
              <SheetHeader>
                <SheetTitle className="font-black text-lg">Categories</SheetTitle>
              </SheetHeader>
              <div className="grid grid-cols-3 gap-2.5 mt-4 overflow-y-auto max-h-[calc(70vh-80px)]">
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    to={`/products/category/${encodeURIComponent(category.name)}`}
                    onClick={() => setMenuOpen(false)}
                    className="flex flex-col items-center p-3 bg-muted/30 rounded-2xl hover:bg-accent/5 transition-all border border-border/20"
                  >
                    {category.image_url ? (
                      <img src={category.image_url} alt={category.name} className="w-11 h-11 object-cover rounded-xl mb-2" />
                    ) : (
                      <div className="w-11 h-11 bg-accent/10 rounded-xl flex items-center justify-center mb-2">
                        <Grid3X3 className="w-5 h-5 text-accent" />
                      </div>
                    )}
                    <span className="text-[10px] font-semibold text-center line-clamp-2">{category.name}</span>
                  </Link>
                ))}
              </div>
            </SheetContent>
          </Sheet>

          <button 
            onClick={() => setCartOpen(true)}
            className="flex flex-col items-center gap-0.5 min-w-[56px] py-1.5 text-muted-foreground relative touch-manipulation"
          >
            <div className="p-1.5 rounded-2xl bg-accent/10 -mt-3 shadow-sm border border-accent/20">
              <ShoppingCart className="w-6 h-6 text-accent" />
            </div>
            {totalItems > 0 && (
              <span className="absolute -top-1 right-1 bg-destructive text-destructive-foreground text-[9px] font-black rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center shadow-md">
                {totalItems > 99 ? '99+' : totalItems}
              </span>
            )}
            <span className="text-[10px] font-semibold text-accent">Cart</span>
          </button>

          <Link to="/orders" className={`flex flex-col items-center gap-0.5 min-w-[56px] py-1.5 ${isActive('/orders') ? 'text-accent' : 'text-muted-foreground'}`}>
            <div className={`p-1 rounded-xl ${isActive('/orders') ? 'bg-accent/10' : ''}`}>
              <Package className="w-[22px] h-[22px]" />
            </div>
            <span className="text-[10px] font-semibold">{isActive('/orders') ? '●' : 'Orders'}</span>
          </Link>

          <Link to={user ? '/profile' : '/auth'} className={`flex flex-col items-center gap-0.5 min-w-[56px] py-1.5 ${isActive('/profile') || isActive('/auth') ? 'text-accent' : 'text-muted-foreground'}`}>
            <div className={`p-1 rounded-xl ${isActive('/profile') || isActive('/auth') ? 'bg-accent/10' : ''}`}>
              <User className="w-[22px] h-[22px]" />
            </div>
            <span className="text-[10px] font-semibold">{isActive('/profile') || isActive('/auth') ? '●' : 'Account'}</span>
          </Link>
        </div>
      </nav>

      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
    </>
  );
};

export default KilimallBottomNav;
