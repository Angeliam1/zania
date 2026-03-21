import React, { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Zap, Tag, Sparkles, Store, ShoppingBag, Truck, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useBanners } from '@/hooks/useBanners';
import { Skeleton } from '@/components/ui/skeleton';

const promoCards = [
  { title: 'Flash Deals', subtitle: 'Up to 40% OFF', icon: Zap, link: '/deals', gradient: 'from-accent/20 to-accent/5' },
  { title: 'Clearance', subtitle: 'Last Items', icon: Tag, link: '/deals', gradient: 'from-destructive/15 to-destructive/5' },
  { title: 'New Arrivals', subtitle: 'Just Landed', icon: Sparkles, link: '/products', gradient: 'from-primary/15 to-primary/5' },
  { title: 'Sell on ZANIA', subtitle: 'Open Store', icon: Store, link: '/sell', gradient: 'from-emerald-500/15 to-emerald-500/5' },
];

const defaultSlides = [
  {
    title: 'Welcome to ZANIA',
    subtitle: "Kenya's smartest marketplace — shop electronics, fashion & more from trusted vendors",
    cta: 'Start Shopping',
    link: '/products',
    gradient: 'from-primary via-primary/90 to-primary/70',
    icon: ShoppingBag,
  },
  {
    title: 'Free Delivery Nationwide',
    subtitle: 'Get your orders delivered within 1–3 business days across Kenya',
    cta: 'Browse Deals',
    link: '/deals',
    gradient: 'from-accent/90 via-accent to-accent/80',
    icon: Truck,
  },
  {
    title: 'Sell on ZANIA',
    subtitle: 'Open your store, reach thousands of buyers. Low 10% commission & M-Pesa payouts',
    cta: 'Start Selling',
    link: '/sell',
    gradient: 'from-emerald-600 via-emerald-500 to-emerald-400',
    icon: Store,
  },
];

const HeroWithPromos = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const { banners, loading } = useBanners();
  const hasBanners = banners.length > 0;
  const slideCount = hasBanners ? banners.length : defaultSlides.length;

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % slideCount);
  }, [slideCount]);

  useEffect(() => {
    if (slideCount === 0) return;
    const timer = setInterval(nextSlide, 5000);
    return () => clearInterval(timer);
  }, [slideCount, nextSlide]);

  if (loading) {
    return (
      <div className="max-w-[1280px] mx-auto px-3 md:px-4 mt-3">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_220px] gap-3">
          <Skeleton className="h-44 md:h-64 rounded-lg" />
          <div className="hidden md:flex flex-col gap-2">
            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-[58px] rounded-lg" />)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-3 md:px-4 mt-2 md:mt-3">
      <div className="grid grid-cols-1 md:grid-cols-[1fr_220px] gap-3">
        {/* Banner slider */}
        <div className="relative overflow-hidden rounded-lg bg-muted shadow-sm">
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${currentSlide * 100}%)` }}
          >
            {hasBanners ? (
              banners.map((banner) => (
                <Link key={banner.id} to={banner.link_url || '/'} className="min-w-full block">
                  <div className="relative h-44 sm:h-52 md:h-64 overflow-hidden">
                    <img src={banner.image_url} alt={banner.title || 'Banner'} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                    <div className="absolute bottom-0 left-0 p-4 md:p-6">
                      {banner.title && (
                        <h2 className="text-lg md:text-2xl font-black text-white drop-shadow-lg leading-tight">
                          {banner.title}
                        </h2>
                      )}
                      {banner.subtitle && (
                        <p className="text-xs md:text-sm text-white/80 mt-0.5">{banner.subtitle}</p>
                      )}
                      <div className="mt-2.5 inline-flex bg-accent text-accent-foreground text-[11px] font-bold px-4 py-2 rounded-lg shadow-lg shadow-accent/30 hover:shadow-xl hover:shadow-accent/40 transition-all">
                        Shop Now →
                      </div>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              defaultSlides.map((slide, idx) => (
                <Link key={idx} to={slide.link} className="min-w-full block">
                  <div className={`relative h-44 sm:h-52 md:h-64 bg-gradient-to-r ${slide.gradient} flex items-center`}>
                    <div className="absolute inset-0 opacity-10">
                      <div className="absolute top-4 right-4 w-32 h-32 md:w-48 md:h-48 rounded-full border-4 border-white/20" />
                      <div className="absolute bottom-2 left-8 w-20 h-20 md:w-28 md:h-28 rounded-full border-4 border-white/10" />
                    </div>
                    <div className="relative z-10 p-5 md:p-8 flex items-center gap-4 md:gap-8 w-full">
                      <div className="flex-1">
                        <h2 className="text-xl md:text-3xl font-black text-white drop-shadow-lg leading-tight">
                          {slide.title}
                        </h2>
                        <p className="text-xs md:text-sm text-white/80 mt-1.5 max-w-md leading-relaxed">
                          {slide.subtitle}
                        </p>
                        <div className="mt-3 inline-flex bg-white text-foreground text-[11px] md:text-sm font-bold px-4 py-2 md:px-6 md:py-2.5 rounded-lg shadow-lg hover:shadow-xl transition-all">
                          {slide.cta} →
                        </div>
                      </div>
                      <div className="hidden sm:flex w-16 h-16 md:w-24 md:h-24 bg-white/15 rounded-2xl items-center justify-center">
                        <slide.icon className="w-8 h-8 md:w-12 md:h-12 text-white" />
                      </div>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>

          {slideCount > 1 && (
            <>
              <button onClick={() => setCurrentSlide((p) => (p - 1 + slideCount) % slideCount)} className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center shadow-lg hover:bg-white transition hidden sm:flex">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button onClick={nextSlide} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center shadow-lg hover:bg-white transition hidden sm:flex">
                <ChevronRight className="w-4 h-4" />
              </button>
              <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex gap-1.5">
                {Array.from({ length: slideCount }).map((_, i) => (
                  <button key={i} onClick={() => setCurrentSlide(i)} className={`rounded-full transition-all ${i === currentSlide ? 'w-6 h-2 bg-accent shadow-sm' : 'w-2 h-2 bg-white/50'}`} />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Right promo cards - desktop */}
        <div className="hidden md:flex flex-col gap-2">
          {promoCards.map((promo) => (
            <Link
              key={promo.title}
              to={promo.link}
              className={`bg-gradient-to-r ${promo.gradient} rounded-lg p-3 hover:shadow-md transition-all flex items-center gap-3 flex-1 border border-border/20 group`}
            >
              <div className="w-9 h-9 rounded-lg bg-card/80 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                <promo.icon className="w-4 h-4 text-foreground" />
              </div>
              <div>
                <p className="text-xs font-bold text-foreground">{promo.title}</p>
                <p className="text-[10px] text-muted-foreground">{promo.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>

        {/* Mobile promo strip */}
        <div className="flex md:hidden gap-2 overflow-x-auto scrollbar-hide -mx-1 px-1">
          {promoCards.map((promo) => (
            <Link
              key={promo.title}
              to={promo.link}
              className={`bg-gradient-to-r ${promo.gradient} rounded-lg px-3 py-2.5 flex items-center gap-2 shrink-0 border border-border/20`}
            >
              <promo.icon className="w-4 h-4 text-foreground shrink-0" />
              <div>
                <p className="text-[10px] font-bold text-foreground whitespace-nowrap">{promo.title}</p>
                <p className="text-[9px] text-muted-foreground whitespace-nowrap">{promo.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HeroWithPromos;
