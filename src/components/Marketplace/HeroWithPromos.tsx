import React, { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Zap, Tag, Sparkles, Store, ShoppingBag, Truck, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useBanners } from '@/hooks/useBanners';
import { Skeleton } from '@/components/ui/skeleton';

const promoCards = [
  { title: 'Flash Deals', subtitle: 'Up to 40% OFF', icon: Zap, link: '/deals', color: 'text-accent' },
  { title: 'Clearance', subtitle: 'Last Items', icon: Tag, link: '/deals', color: 'text-destructive' },
  { title: 'New Arrivals', subtitle: 'Just Landed', icon: Sparkles, link: '/products', color: 'text-primary' },
  { title: 'Sell on ZANIA', subtitle: 'Open Store', icon: Store, link: '/sell', color: 'text-emerald-500' },
];

const defaultSlides = [
  {
    title: 'Top Smartphones',
    subtitle: 'Latest flagship phones at unbeatable prices',
    cta: 'Shop Now',
    link: '/products/category/Smartphones',
    gradient: 'from-[#1a1a2e] via-[#16213e] to-[#0f3460]',
    icon: ShoppingBag,
  },
  {
    title: 'Free Delivery',
    subtitle: '1–3 day delivery across Kenya',
    cta: 'Browse Deals',
    link: '/deals',
    gradient: 'from-accent/90 via-accent to-accent/80',
    icon: Truck,
  },
  {
    title: 'Sell on ZANIA',
    subtitle: 'Open your store, low 10% commission & M-Pesa payouts',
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
    return <Skeleton className="h-40 md:h-72 rounded-xl mt-2" />;
  }

  return (
    <div className="mt-2">
      <div className="grid grid-cols-1 md:grid-cols-[1fr_200px] gap-3">
        {/* Banner slider — full-bleed on mobile */}
        <div className="relative overflow-hidden rounded-2xl bg-muted shadow-md group">
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${currentSlide * 100}%)` }}
          >
            {hasBanners ? (
              banners.map((banner) => (
                <Link key={banner.id} to={banner.link_url || '/'} className="min-w-full block">
                  <div className="relative h-40 sm:h-52 md:h-72 overflow-hidden">
                    <img src={banner.image_url} alt={banner.title || 'Banner'} className="w-full h-full object-cover" loading="eager" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute bottom-0 left-0 p-4 md:p-8">
                      {banner.title && (
                        <h2 className="text-lg md:text-3xl font-black text-white drop-shadow-lg leading-tight">
                          {banner.title}
                        </h2>
                      )}
                      {banner.subtitle && (
                        <p className="text-[11px] md:text-sm text-white/80 mt-1 max-w-md">{banner.subtitle}</p>
                      )}
                      <div className="mt-2.5 inline-flex bg-accent text-accent-foreground text-[11px] font-bold px-4 py-2 rounded-xl shadow-lg shadow-accent/30">
                        Shop Now →
                      </div>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              defaultSlides.map((slide, idx) => (
                <Link key={idx} to={slide.link} className="min-w-full block">
                  <div className={`relative h-40 sm:h-52 md:h-72 bg-gradient-to-r ${slide.gradient} flex items-center overflow-hidden`}>
                    <div className="absolute inset-0 opacity-[0.07]">
                      <div className="absolute top-4 right-4 w-32 h-32 md:w-56 md:h-56 rounded-full border-[6px] border-white" />
                      <div className="absolute -bottom-4 -left-4 w-20 h-20 md:w-36 md:h-36 rounded-full border-[4px] border-white" />
                    </div>
                    <div className="relative z-10 p-4 md:p-8 flex items-center gap-6 w-full">
                      <div className="flex-1">
                        <h2 className="text-xl md:text-4xl font-black text-white drop-shadow-lg leading-tight">
                          {slide.title}
                        </h2>
                        <p className="text-[11px] md:text-sm text-white/80 mt-1.5 max-w-md leading-relaxed">
                          {slide.subtitle}
                        </p>
                        <div className="mt-3 inline-flex bg-white text-foreground text-[11px] md:text-sm font-bold px-4 py-2 md:px-7 md:py-3 rounded-xl shadow-lg">
                          {slide.cta} →
                        </div>
                      </div>
                      <div className="hidden sm:flex w-20 h-20 md:w-28 md:h-28 bg-white/10 backdrop-blur-sm rounded-2xl items-center justify-center border border-white/20">
                        <slide.icon className="w-10 h-10 md:w-14 md:h-14 text-white" />
                      </div>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>

          {slideCount > 1 && (
            <>
              <button
                onClick={() => setCurrentSlide((p) => (p - 1 + slideCount) % slideCount)}
                className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-card/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <ChevronLeft className="w-4 h-4 text-foreground" />
              </button>
              <button
                onClick={nextSlide}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-card/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <ChevronRight className="w-4 h-4 text-foreground" />
              </button>
              <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex gap-1.5">
                {Array.from({ length: slideCount }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentSlide(i)}
                    className={`rounded-full transition-all duration-300 ${
                      i === currentSlide ? 'w-6 h-1.5 bg-accent' : 'w-1.5 h-1.5 bg-white/40'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Right promo cards - desktop only */}
        <div className="hidden md:flex flex-col gap-2">
          {promoCards.map((promo) => (
            <Link
              key={promo.title}
              to={promo.link}
              className="bg-card rounded-xl p-3.5 hover:shadow-md transition-all flex items-center gap-3 flex-1 border border-border/30 hover:border-accent/30 group"
            >
              <div className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center group-hover:scale-110 transition-transform">
                <promo.icon className={`w-5 h-5 ${promo.color}`} />
              </div>
              <div>
                <p className="text-xs font-bold text-foreground">{promo.title}</p>
                <p className="text-[10px] text-muted-foreground">{promo.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>

        {/* Mobile promo strip */}
        <div className="flex md:hidden gap-1.5 overflow-x-auto scrollbar-hide -mx-0.5 px-0.5 mt-1">
          {promoCards.map((promo) => (
            <Link
              key={promo.title}
              to={promo.link}
              className="bg-card rounded-xl px-3 py-2 flex items-center gap-1.5 shrink-0 border border-border/20 active:scale-95 transition-transform"
            >
              <promo.icon className={`w-3.5 h-3.5 ${promo.color} shrink-0`} />
              <div>
                <p className="text-[10px] font-bold text-foreground whitespace-nowrap">{promo.title}</p>
                <p className="text-[8px] text-muted-foreground whitespace-nowrap">{promo.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HeroWithPromos;
