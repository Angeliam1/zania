import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Grid3X3, User, ShoppingCart, Menu } from 'lucide-react';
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
      <nav className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-md border-t border-border z-50 md:hidden safe-area-bottom">
        <div className="flex items-center justify-around py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          <Link 
            to="/" 
            className={`flex flex-col items-center p-2 min-w-[60px] touch-target ${isActive('/') ? 'text-primary' : 'text-muted-foreground'}`}
          >
            <Home className="h-5 w-5" />
            <span className="text-[10px] mt-0.5 font-medium">Home</span>
          </Link>

          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <button className="flex flex-col items-center p-2 min-w-[60px] touch-target text-muted-foreground">
                <Grid3X3 className="h-5 w-5" />
                <span className="text-[10px] mt-0.5 font-medium">Categories</span>
              </button>
            </SheetTrigger>
            <SheetContent side="bottom" className="h-[70vh] rounded-t-2xl">
              <SheetHeader>
                <SheetTitle>Categories</SheetTitle>
              </SheetHeader>
              <div className="grid grid-cols-3 gap-3 mt-4 overflow-y-auto max-h-[calc(70vh-80px)]">
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    to={`/products/category/${encodeURIComponent(category.name)}`}
                    onClick={() => setMenuOpen(false)}
                    className="flex flex-col items-center p-3 bg-muted rounded-xl hover:bg-primary/10 transition-colors touch-target"
                  >
                    {category.image_url ? (
                      <img src={category.image_url} alt={category.name} className="w-10 h-10 object-cover rounded-lg mb-2" />
                    ) : (
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-2">
                        <Grid3X3 className="w-5 h-5 text-primary" />
                      </div>
                    )}
                    <span className="text-xs font-medium text-center line-clamp-2">{category.name}</span>
                  </Link>
                ))}
              </div>
            </SheetContent>
          </Sheet>

          <button 
            onClick={() => setCartOpen(true)}
            className="flex flex-col items-center p-2 min-w-[60px] touch-target text-muted-foreground relative"
          >
            <ShoppingCart className="h-5 w-5" />
            {totalItems > 0 && (
              <span className="absolute top-0.5 right-2 bg-primary text-primary-foreground text-[10px] font-bold rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center">
                {totalItems > 99 ? '99+' : totalItems}
              </span>
            )}
            <span className="text-[10px] mt-0.5 font-medium">Cart</span>
          </button>

          <Link 
            to={user ? '/profile' : '/auth'} 
            className={`flex flex-col items-center p-2 min-w-[60px] touch-target ${isActive('/profile') || isActive('/auth') ? 'text-primary' : 'text-muted-foreground'}`}
          >
            <User className="h-5 w-5" />
            <span className="text-[10px] mt-0.5 font-medium">Account</span>
          </Link>
        </div>
      </nav>

      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
    </>
  );
};

export default KilimallBottomNav;
