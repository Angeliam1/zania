import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Grid3X3, User, ShoppingCart } from 'lucide-react';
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

  const navItems = [
    { path: '/', icon: Home, label: 'Home', isLink: true },
    { icon: Grid3X3, label: 'Categories', isLink: false, isSheet: true },
    { icon: ShoppingCart, label: 'Cart', isLink: false, isCart: true },
    { path: user ? '/profile' : '/auth', icon: User, label: 'Account', isLink: true },
  ];

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-xl border-t border-border/30 z-50 md:hidden">
        <div className="flex items-center justify-around py-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          {navItems.map((item) => {
            if (item.isSheet) {
              return (
                <Sheet key={item.label} open={menuOpen} onOpenChange={setMenuOpen}>
                  <SheetTrigger asChild>
                    <button className="flex flex-col items-center p-2 min-w-[60px] touch-target text-muted-foreground">
                      <item.icon className="h-5 w-5" />
                      <span className="text-[10px] mt-0.5 font-semibold">{item.label}</span>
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
                          className="flex flex-col items-center p-3 bg-muted/30 rounded-2xl hover:bg-primary/5 transition-all touch-target border border-border/20"
                        >
                          {category.image_url ? (
                            <img src={category.image_url} alt={category.name} className="w-10 h-10 object-cover rounded-xl mb-2" />
                          ) : (
                            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center mb-2">
                              <Grid3X3 className="w-5 h-5 text-primary" />
                            </div>
                          )}
                          <span className="text-[10px] font-semibold text-center line-clamp-2">{category.name}</span>
                        </Link>
                      ))}
                    </div>
                  </SheetContent>
                </Sheet>
              );
            }

            if (item.isCart) {
              return (
                <button 
                  key={item.label}
                  onClick={() => setCartOpen(true)}
                  className="flex flex-col items-center p-2 min-w-[60px] touch-target text-muted-foreground relative"
                >
                  <item.icon className="h-5 w-5" />
                  {totalItems > 0 && (
                    <span className="absolute top-0.5 right-2 bg-primary text-primary-foreground text-[9px] font-black rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center shadow-md">
                      {totalItems > 99 ? '99+' : totalItems}
                    </span>
                  )}
                  <span className="text-[10px] mt-0.5 font-semibold">{item.label}</span>
                </button>
              );
            }

            return (
              <Link 
                key={item.label}
                to={item.path!} 
                className={`flex flex-col items-center p-2 min-w-[60px] touch-target transition-colors ${
                  isActive(item.path!) ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                <div className={`p-1 rounded-xl transition-all ${isActive(item.path!) ? 'bg-primary/10' : ''}`}>
                  <item.icon className="h-5 w-5" />
                </div>
                <span className="text-[10px] mt-0.5 font-semibold">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
    </>
  );
};

export default KilimallBottomNav;
