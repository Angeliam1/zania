import React, { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useBanners } from '@/hooks/useBanners';
import { Skeleton } from '@/components/ui/skeleton';

const HeroSlider = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const { banners, loading } = useBanners();

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % banners.length);
  }, [banners.length]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + banners.length) % banners.length);
  }, [banners.length]);

  useEffect(() => {
    if (banners.length === 0) return;
    const timer = setInterval(nextSlide, 5000);
    return () => clearInterval(timer);
  }, [banners.length, nextSlide]);

  if (loading) {
    return (
      <div className="mx-4 mt-4">
        <Skeleton className="h-44 sm:h-56 md:h-72 w-full rounded-2xl" />
      </div>
    );
  }

  if (banners.length === 0) return null;

  return (
    <div className="relative overflow-hidden rounded-2xl mx-3 md:mx-4 mt-3 md:mt-4 shadow-xl shadow-black/10">
      <div 
        className="flex transition-transform duration-700 ease-[cubic-bezier(0.25,0.1,0.25,1)]"
        style={{ transform: `translateX(-${currentSlide * 100}%)` }}
      >
        {banners.map((banner) => (
          <Link 
            key={banner.id} 
            to={banner.link_url || '/'}
            className="min-w-full relative block"
          >
            <div className="relative h-44 sm:h-56 md:h-72 lg:h-80 overflow-hidden">
              <img 
                src={banner.image_url} 
                alt={banner.title || 'Banner'}
                className="w-full h-full object-cover"
              />
              {/* Premium gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/30 to-transparent" />
              
              <div className="absolute bottom-0 left-0 right-0 p-5 md:p-8">
                {banner.title && (
                  <h2 className="text-xl sm:text-2xl md:text-4xl font-black text-white tracking-tight leading-tight drop-shadow-2xl">
                    {banner.title}
                  </h2>
                )}
                {banner.subtitle && (
                  <p className="text-sm sm:text-base text-white/80 mt-1.5 font-medium drop-shadow-lg max-w-md">
                    {banner.subtitle}
                  </p>
                )}
                <div className="mt-3 inline-flex items-center gap-2 bg-primary-foreground/20 backdrop-blur-sm text-white text-xs font-semibold px-4 py-2 rounded-full">
                  Shop Now <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Navigation Arrows */}
      <button 
        onClick={prevSlide}
        className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-white hover:scale-110 transition-all hidden sm:flex"
      >
        <ChevronLeft className="w-4 h-4 text-foreground" />
      </button>
      <button 
        onClick={nextSlide}
        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-white hover:scale-110 transition-all hidden sm:flex"
      >
        <ChevronRight className="w-4 h-4 text-foreground" />
      </button>

      {/* Progress Dots */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
        {banners.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`rounded-full transition-all duration-500 ${
              index === currentSlide 
                ? 'w-7 h-2 bg-white' 
                : 'w-2 h-2 bg-white/40 hover:bg-white/60'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default HeroSlider;
