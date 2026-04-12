import React, { useState, useEffect } from 'react';
import { ShoppingCart, User, Package, HelpCircle, Menu, X, Grid3X3, Store, ChevronRight, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import CartDrawer from '@/components/ShoppingCart/CartDrawer';
import SearchWithSuggestions from '@/components/SearchWithSuggestions';
import { useCategories } from '@/hooks/useCategories';
import zaniaLogo from '@/assets/zania-logo-africa.png';

const LogoWithFallback = ({ className }: { className?: string }) => {
  const [imgError, setImgError] = useState(false);
  const isMobile = className === 'mobile';

  if (imgError) {
    return (
      <span className={`font-black tracking-tight text-primary-foreground drop-shadow-md ${isMobile ? 'text-2xl' : 'text-3xl'}`}>
        🌍 ZANIA
      </span>
    );
  }

  return (
    <img
      src={zaniaLogo}
      alt="ZANIA"
      onError={() => setImgError(true)}
      className={`object-contain drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)] ${
        isMobile ? 'h-7 w-auto' : 'h-12 w-auto max-w-[220px]'
      }`}
      style={{ filter: 'brightness(0) invert(1)' }}
    />
  );
};

const MarketplaceHeader = () => {
  const [cartOpen, setCartOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const { items } = useCart();
  const { user } = useAuth();
  const { categories } = useCategories();
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [sidebarOpen]);

  return (
    <>
      <header className="sticky top-0 z-50">
        {/* Top strip - desktop only */}
        <div className="hidden md:block bg-primary text-primary-foreground/70 text-[11px]">
          <div className="max-w-[1280px] mx-auto px-4 flex items-center justify-between h-8">
            <span className="font-medium text-primary-foreground/50">Welcome to ZANIA — Kenya's Smart Marketplace</span>
            <div className="flex items-center gap-4">
              <Link to="/faq" className="hover:text-accent transition-colors flex items-center gap-1">
                <HelpCircle className="w-3 h-3" /> Help
              </Link>
              <Link to="/contact" className="hover:text-accent transition-colors">Contact Us</Link>
              <Link to="/deals" className="text-accent font-semibold hover:underline">Today's Deals</Link>
            </div>
          </div>
        </div>

        {/* Main header — compact on mobile */}
        <div className="bg-primary">
          <div className="max-w-[1280px] mx-auto px-2 md:px-4">
            {/* Mobile: single compact row */}
            <div className="flex md:hidden items-center gap-2 h-12">
              <button
                onClick={() => setSidebarOpen(true)}
                className="text-primary-foreground/90 p-2 shrink-0 relative z-[51] touch-manipulation active:scale-90 transition-transform"
                style={{ touchAction: 'manipulation' }}
              >
                <Menu className="w-5 h-5" />
              </button>
              <Link to="/" className="shrink-0">
                <LogoWithFallback className="mobile" />
              </Link>
              <div className="flex-1 min-w-0" />
              <button
                onClick={() => setCartOpen(true)}
                className="text-primary-foreground/90 p-2 relative shrink-0 touch-manipulation active:scale-90 transition-transform"
              >
                <ShoppingCart className="w-5 h-5" />
                {totalItems > 0 && (
                  <span className="absolute top-0.5 right-0 bg-accent text-accent-foreground text-[8px] font-black rounded-full h-4 min-w-[16px] px-0.5 flex items-center justify-center animate-in zoom-in-50">
                    {totalItems > 99 ? '99+' : totalItems}
                  </span>
                )}
              </button>
            </div>
            {/* Mobile: Search row */}
            <div className="flex md:hidden pb-2 px-0.5">
              <div className="flex-1">
                <SearchWithSuggestions />
              </div>
            </div>

            {/* Desktop layout */}
            <div className="hidden md:flex items-center gap-5 h-[72px]">
              <Link to="/" className="shrink-0 relative z-10">
                <LogoWithFallback className="desktop" />
              </Link>
              <div className="flex-1 max-w-xl">
                <SearchWithSuggestions />
              </div>
              <div className="flex items-center gap-0.5 shrink-0">
                <Link to={user ? '/profile' : '/auth'}>
                  <Button variant="ghost" size="sm" className="text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10 gap-1 h-9 px-2.5 text-[11px]">
                    <User className="h-4 w-4" />
                    <div className="text-left leading-tight">
                      <div className="text-[10px] text-primary-foreground/50">{user ? 'Your' : 'Sign In'}</div>
                      <div className="font-semibold">Account</div>
                    </div>
                  </Button>
                </Link>
                <Link to="/orders">
                  <Button variant="ghost" size="sm" className="text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10 gap-1 h-9 px-2.5 text-[11px]">
                    <Package className="h-4 w-4" />
                    <div className="text-left leading-tight">
                      <div className="text-[10px] text-primary-foreground/50">Track</div>
                      <div className="font-semibold">Orders</div>
                    </div>
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10 gap-1 h-9 px-2.5 text-[11px] relative"
                  onClick={() => setCartOpen(true)}
                >
                  <ShoppingCart className="h-4 w-4" />
                  <div className="text-left leading-tight">
                    <div className="text-[10px] text-primary-foreground/50">Your</div>
                    <div className="font-semibold">Cart</div>
                  </div>
                  {totalItems > 0 && (
                    <span className="absolute top-0 right-0 bg-accent text-accent-foreground text-[9px] font-black rounded-full h-4 min-w-[16px] px-0.5 flex items-center justify-center">
                      {totalItems > 99 ? '99+' : totalItems}
                    </span>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop category nav */}
        <div className="hidden md:block bg-card border-b border-border/50">
          <div className="max-w-[1280px] mx-auto px-4 flex items-center gap-0 overflow-x-auto scrollbar-hide h-9">
            {categories.filter(c => !c.parent_id).slice(0, 10).map((cat) => {
              const subcats = categories.filter(c => c.parent_id === cat.id);
              return (
                <div key={cat.id} className="relative group h-full">
                  <Link
                    to={`/products/category/${encodeURIComponent(cat.name)}`}
                    className="whitespace-nowrap px-3 text-[12px] font-medium text-foreground/70 hover:text-accent transition-colors h-full flex items-center border-b-2 border-transparent hover:border-accent"
                  >
                    {cat.name}
                  </Link>
                  {subcats.length > 0 && (
                    <div className="absolute left-0 top-full bg-card border border-border rounded-b-lg shadow-lg min-w-[200px] py-1 z-50 hidden group-hover:block">
                      {subcats.map((sub) => (
                        <Link
                          key={sub.id}
                          to={`/products/category/${encodeURIComponent(sub.name)}`}
                          className="block px-4 py-2 text-xs text-foreground/80 hover:bg-muted hover:text-accent transition-colors"
                        >
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            <Link to="/deals" className="whitespace-nowrap px-3 text-[12px] font-bold text-accent h-full flex items-center">
              🔥 Deals
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <>
          <div className="fixed inset-0 bg-black/50 z-[60] backdrop-blur-[2px]" onClick={() => setSidebarOpen(false)} />
          <div className="fixed left-0 top-0 h-full w-[75vw] max-w-[300px] bg-card z-[61] flex flex-col animate-in slide-in-from-left duration-200" style={{ maxHeight: '100dvh' }}>
            <div className="p-4 bg-primary text-primary-foreground flex items-center justify-between shrink-0">
              <div>
                <p className="text-[10px] text-primary-foreground/60">Welcome to</p>
                <p className="font-bold text-sm">ZANIA</p>
              </div>
              <button onClick={() => setSidebarOpen(false)} className="p-1 active:scale-90 transition-transform">
                <X className="w-5 h-5 text-primary-foreground/60" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain py-2">
              {activeCategoryId ? (
                <>
                  <button
                    onClick={() => setActiveCategoryId(null)}
                    className="flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-accent hover:bg-muted/50 w-full"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> All Categories
                  </button>
                  <p className="px-4 py-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    {categories.find(c => c.id === activeCategoryId)?.name}
                  </p>
                  {categories.filter(c => c.parent_id === activeCategoryId).length > 0 ? (
                    categories.filter(c => c.parent_id === activeCategoryId).map((sub) => (
                      <Link
                        key={sub.id}
                        to={`/products/category/${encodeURIComponent(sub.name)}`}
                        onClick={() => { setSidebarOpen(false); setActiveCategoryId(null); }}
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted/50 transition-colors active:bg-muted"
                      >
                        {sub.image_url ? (
                          <img src={sub.image_url} alt={sub.name} className="w-7 h-7 rounded-md object-cover" />
                        ) : (
                          <div className="w-7 h-7 bg-muted rounded-md flex items-center justify-center">
                            <Grid3X3 className="w-3.5 h-3.5 text-muted-foreground" />
                          </div>
                        )}
                        <span className="text-xs font-medium text-foreground">{sub.name}</span>
                      </Link>
                    ))
                  ) : (
                    <Link
                      to={`/products/category/${encodeURIComponent(categories.find(c => c.id === activeCategoryId)?.name || '')}`}
                      onClick={() => { setSidebarOpen(false); setActiveCategoryId(null); }}
                      className="px-4 py-2.5 text-xs text-muted-foreground block"
                    >
                      Browse all →
                    </Link>
                  )}
                </>
              ) : (
                <>
                  <p className="px-4 py-2 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Categories</p>
                  {categories.filter(c => !c.parent_id).map((cat) => {
                    const hasSubs = categories.some(c => c.parent_id === cat.id);
                    return (
                      <button
                        key={cat.id}
                        onClick={() => {
                          if (hasSubs) {
                            setActiveCategoryId(cat.id);
                          } else {
                            window.location.href = `/products/category/${encodeURIComponent(cat.name)}`;
                            setSidebarOpen(false);
                          }
                        }}
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted/50 active:bg-muted transition-colors w-full text-left"
                      >
                        {cat.image_url ? (
                          <img src={cat.image_url} alt={cat.name} className="w-7 h-7 rounded-md object-cover" />
                        ) : (
                          <div className="w-7 h-7 bg-muted rounded-md flex items-center justify-center">
                            <Grid3X3 className="w-3.5 h-3.5 text-muted-foreground" />
                          </div>
                        )}
                        <span className="text-xs font-medium text-foreground flex-1">{cat.name}</span>
                        {hasSubs && <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />}
                      </button>
                    );
                  })}
                </>
              )}
            </div>
            <div className="border-t border-border/50 py-2 shrink-0">
              <Link to="/sell" onClick={() => setSidebarOpen(false)} className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted/50 active:bg-muted text-xs font-medium text-accent">
                <Store className="w-4 h-4" /> Sell on ZANIA
              </Link>
              <Link to={user ? '/profile' : '/auth'} onClick={() => setSidebarOpen(false)} className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted/50 active:bg-muted text-xs font-medium text-foreground">
                <User className="w-4 h-4" /> {user ? 'My Account' : 'Sign In / Register'}
              </Link>
              <Link to="/orders" onClick={() => setSidebarOpen(false)} className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted/50 active:bg-muted text-xs font-medium text-foreground">
                <Package className="w-4 h-4" /> My Orders
              </Link>
              <Link to="/faq" onClick={() => setSidebarOpen(false)} className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted/50 active:bg-muted text-xs font-medium text-foreground">
                <HelpCircle className="w-4 h-4" /> Help Center
              </Link>
            </div>
          </div>
        </>
      )}

      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
    </>
  );
};

export default MarketplaceHeader;
