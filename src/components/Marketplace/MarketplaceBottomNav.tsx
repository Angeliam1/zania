import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Grid3X3, User, ShoppingCart, Package, ChevronRight, ArrowLeft } from 'lucide-react';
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
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const { categories } = useCategories();
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const isActive = (path: string) => location.pathname === path;

  const topLevel = categories.filter(c => !c.parent_id);

  const handleClose = () => {
    setMenuOpen(false);
    setActiveCategoryId(null);
  };

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 bg-card/98 backdrop-blur-lg border-t border-border/40 z-50 md:hidden shadow-[0_-2px_10px_rgba(0,0,0,0.08)]">
        <div className="flex items-center justify-around h-14 pb-[env(safe-area-inset-bottom)]">
          {/* Home */}
          <Link to="/" className={`flex flex-col items-center justify-center gap-0.5 min-w-[56px] py-1.5 transition-colors ${isActive('/') ? 'text-accent' : 'text-muted-foreground'}`}>
            <div className={`p-1 rounded-xl transition-all ${isActive('/') ? 'bg-accent/10' : ''}`}>
              <Home className="w-[22px] h-[22px]" />
            </div>
            <span className="text-[10px] font-semibold">{isActive('/') ? '●' : 'Home'}</span>
          </Link>

          {/* Categories */}
          <Sheet open={menuOpen} onOpenChange={(open) => { setMenuOpen(open); if (!open) setActiveCategoryId(null); }}>
            <SheetTrigger asChild>
              <button className="flex flex-col items-center justify-center gap-0.5 min-w-[56px] py-1.5 text-muted-foreground touch-manipulation">
                <div className="p-1 rounded-xl">
                  <Grid3X3 className="w-[22px] h-[22px]" />
                </div>
                <span className="text-[10px] font-semibold">Categories</span>
              </button>
            </SheetTrigger>
            <SheetContent side="bottom" className="h-[70vh] rounded-t-3xl">
              <SheetHeader>
                <SheetTitle className="text-sm font-bold">
                  {activeCategoryId
                    ? categories.find(c => c.id === activeCategoryId)?.name || 'Subcategories'
                    : 'All Categories'}
                </SheetTitle>
              </SheetHeader>
              <div className="mt-3 overflow-y-auto max-h-[calc(70vh-60px)]">
                {activeCategoryId ? (
                  <>
                    <button
                      onClick={() => setActiveCategoryId(null)}
                      className="flex items-center gap-2 px-3 py-2.5 text-xs font-semibold text-accent hover:bg-muted/50 w-full mb-1"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" /> All Categories
                    </button>
                    {categories.filter(c => c.parent_id === activeCategoryId).length > 0 ? (
                      <div className="grid grid-cols-3 gap-2.5">
                        {categories.filter(c => c.parent_id === activeCategoryId).map((sub) => (
                          <Link
                            key={sub.id}
                            to={`/products/category/${encodeURIComponent(sub.name)}`}
                            onClick={handleClose}
                            className="flex flex-col items-center p-3 bg-muted/30 rounded-2xl hover:bg-accent/5 transition-all border border-border/20"
                          >
                            {sub.image_url ? (
                              <img src={sub.image_url} alt={sub.name} className="w-11 h-11 object-cover rounded-xl mb-1.5" />
                            ) : (
                              <div className="w-11 h-11 bg-accent/10 rounded-xl flex items-center justify-center mb-1.5">
                                <Grid3X3 className="w-5 h-5 text-accent" />
                              </div>
                            )}
                            <span className="text-[10px] font-semibold text-center line-clamp-2">{sub.name}</span>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <Link
                        to={`/products/category/${encodeURIComponent(categories.find(c => c.id === activeCategoryId)?.name || '')}`}
                        onClick={handleClose}
                        className="block px-3 py-3 text-xs text-accent font-medium"
                      >
                        Browse all products →
                      </Link>
                    )}
                  </>
                ) : (
                  <div className="grid grid-cols-3 gap-2.5">
                    {topLevel.map((cat) => {
                      const hasSubs = categories.some(c => c.parent_id === cat.id);
                      return hasSubs ? (
                        <button
                          key={cat.id}
                          onClick={() => setActiveCategoryId(cat.id)}
                          className="flex flex-col items-center p-3 bg-muted/30 rounded-2xl hover:bg-accent/5 transition-all border border-border/20 relative"
                        >
                          {cat.image_url ? (
                            <img src={cat.image_url} alt={cat.name} className="w-11 h-11 object-cover rounded-xl mb-1.5" />
                          ) : (
                            <div className="w-11 h-11 bg-accent/10 rounded-xl flex items-center justify-center mb-1.5">
                              <Grid3X3 className="w-5 h-5 text-accent" />
                            </div>
                          )}
                          <span className="text-[10px] font-semibold text-center line-clamp-2">{cat.name}</span>
                          <ChevronRight className="w-3 h-3 text-muted-foreground absolute top-1 right-1" />
                        </button>
                      ) : (
                        <Link
                          key={cat.id}
                          to={`/products/category/${encodeURIComponent(cat.name)}`}
                          onClick={handleClose}
                          className="flex flex-col items-center p-3 bg-muted/30 rounded-2xl hover:bg-accent/5 transition-all border border-border/20"
                        >
                          {cat.image_url ? (
                            <img src={cat.image_url} alt={cat.name} className="w-11 h-11 object-cover rounded-xl mb-1.5" />
                          ) : (
                            <div className="w-11 h-11 bg-accent/10 rounded-xl flex items-center justify-center mb-1.5">
                              <Grid3X3 className="w-5 h-5 text-accent" />
                            </div>
                          )}
                          <span className="text-[10px] font-semibold text-center line-clamp-2">{cat.name}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>

          {/* Cart - center, prominent */}
          <button onClick={() => setCartOpen(true)} className="flex flex-col items-center justify-center gap-0.5 min-w-[56px] py-1.5 text-muted-foreground relative touch-manipulation">
            <div className="p-1.5 rounded-2xl bg-accent/10 -mt-3 shadow-sm border border-accent/20">
              <ShoppingCart className="w-6 h-6 text-accent" />
            </div>
            {totalItems > 0 && (
              <span className="absolute -top-1 right-1 bg-destructive text-destructive-foreground text-[9px] font-black rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center shadow-md animate-in zoom-in-50">
                {totalItems > 99 ? '99+' : totalItems}
              </span>
            )}
            <span className="text-[10px] font-semibold text-accent">Cart</span>
          </button>

          {/* Orders */}
          <Link to="/orders" className={`flex flex-col items-center justify-center gap-0.5 min-w-[56px] py-1.5 transition-colors ${isActive('/orders') ? 'text-accent' : 'text-muted-foreground'}`}>
            <div className={`p-1 rounded-xl transition-all ${isActive('/orders') ? 'bg-accent/10' : ''}`}>
              <Package className="w-[22px] h-[22px]" />
            </div>
            <span className="text-[10px] font-semibold">{isActive('/orders') ? '●' : 'Orders'}</span>
          </Link>

          {/* Account */}
          <Link to={user ? '/profile' : '/auth'} className={`flex flex-col items-center justify-center gap-0.5 min-w-[56px] py-1.5 transition-colors ${isActive('/profile') || isActive('/auth') ? 'text-accent' : 'text-muted-foreground'}`}>
            <div className={`p-1 rounded-xl transition-all ${isActive('/profile') || isActive('/auth') ? 'bg-accent/10' : ''}`}>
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

export default MarketplaceBottomNav;
