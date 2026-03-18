import React, { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useBanners } from '@/hooks/useBanners';
import { Skeleton } from '@/components/ui/skeleton';

const promoCards = [
  { title: 'Top Deals', subtitle: 'Up to 40% OFF', bg: 'bg-accent/10', link: '/deals', emoji: '🔥' },
  { title: 'Clearance Sale', subtitle: 'Last Items', bg: 'bg-destructive/10', link: '/deals', emoji: '⚡' },
  { title: 'New Arrivals', subtitle: 'Just Landed', bg: 'bg-info/10', link: '/products', emoji: '🆕' },
];

const HeroWithPromos = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const { banners, loading } = useBanners();

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % banners.length);
  }, [banners.length]);

  useEffect(() => {
    if (banners.length === 0) return;
    const timer = setInterval(nextSlide, 5000);
    return () => clearInterval(timer);
  }, [banners.length, nextSlide]);

  if (loading) {
    return (
      <div className="max-w-[1280px] mx-auto px-3 md:px-4 mt-3">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_220px] gap-2">
          <Skeleton className="h-40 md:h-56 rounded-sm" />
          <div className="hidden md:flex flex-col gap-2">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-[68px] rounded-sm" />)}
          </div>
        </div>
      </div>
    );
  }

  if (banners.length === 0) return null;

  return (
    <div className="max-w-[1280px] mx-auto px-3 md:px-4 mt-2 md:mt-3">
      <div className="grid grid-cols-1 md:grid-cols-[1fr_200px] gap-2">
        {/* Banner slider */}
        <div className="relative overflow-hidden rounded-sm bg-muted">
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${currentSlide * 100}%)` }}
          >
            {banners.map((banner) => (
              <Link key={banner.id} to={banner.link_url || '/'} className="min-w-full block">
                <div className="relative h-40 sm:h-48 md:h-56 overflow-hidden">
                  <img src={banner.image_url} alt={banner.title || 'Banner'} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-0 left-0 p-4 md:p-6">
                    {banner.title && <h2 className="text-lg md:text-2xl font-bold text-white drop-shadow-lg">{banner.title}</h2>}
                    {banner.subtitle && <p className="text-xs md:text-sm text-white/80 mt-0.5">{banner.subtitle}</p>}
                    <div className="mt-2 inline-flex bg-accent text-accent-foreground text-[11px] font-bold px-3 py-1.5 rounded-sm">
                      Shop Now →
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {banners.length > 1 && (
            <>
              <button onClick={() => setCurrentSlide((p) => (p - 1 + banners.length) % banners.length)} className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 bg-white/80 rounded-full flex items-center justify-center shadow hover:bg-white transition hidden sm:flex">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button onClick={nextSlide} className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 bg-white/80 rounded-full flex items-center justify-center shadow hover:bg-white transition hidden sm:flex">
                <ChevronRight className="w-4 h-4" />
              </button>
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                {banners.map((_, i) => (
                  <button key={i} onClick={() => setCurrentSlide(i)} className={`rounded-full transition-all ${i === currentSlide ? 'w-5 h-1.5 bg-accent' : 'w-1.5 h-1.5 bg-white/50'}`} />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Right promo cards - desktop */}
        <div className="hidden md:flex flex-col gap-2">
          {promoCards.map((promo) => (
            <Link key={promo.title} to={promo.link} className={`${promo.bg} rounded-sm p-3 hover:shadow-md transition-all flex items-center gap-2 flex-1`}>
              <span className="text-xl">{promo.emoji}</span>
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
            <Link key={promo.title} to={promo.link} className={`${promo.bg} rounded-sm px-3 py-2 flex items-center gap-1.5 shrink-0`}>
              <span className="text-sm">{promo.emoji}</span>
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
