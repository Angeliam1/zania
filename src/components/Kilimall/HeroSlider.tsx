import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useBanners } from '@/hooks/useBanners';
import { Skeleton } from '@/components/ui/skeleton';

const HeroSlider = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const { banners, loading } = useBanners();

  useEffect(() => {
    if (banners.length === 0) return;
    
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % banners.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [banners.length]);

  if (loading) {
    return (
      <div className="mx-4 mt-4">
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  if (banners.length === 0) {
    return null;
  }

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % banners.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + banners.length) % banners.length);

  return (
    <div className="relative overflow-hidden rounded-2xl mx-3 md:mx-4 mt-3 md:mt-4 shadow-lg">
      <div 
        className="flex transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${currentSlide * 100}%)` }}
      >
        {banners.map((banner) => (
          <Link 
            key={banner.id} 
            to={banner.link_url || '/'}
            className="min-w-full relative hero-slider-item"
          >
            <div className="relative h-40 sm:h-48 md:h-64 lg:h-72 overflow-hidden">
              <img 
                src={banner.image_url} 
                alt={banner.title || 'Banner'}
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                {banner.title && (
                  <h2 className="text-xl sm:text-2xl md:text-3xl font-bold drop-shadow-lg">{banner.title}</h2>
                )}
                {banner.subtitle && (
                  <p className="text-xs sm:text-sm md:text-base opacity-90 mt-1 drop-shadow">{banner.subtitle}</p>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Navigation Arrows - Hidden on very small screens */}
      <button 
        onClick={prevSlide}
        className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 bg-white/90 rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-colors touch-target hidden sm:flex"
      >
        <ChevronLeft className="w-5 h-5 text-foreground" />
      </button>
      <button 
        onClick={nextSlide}
        className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 bg-white/90 rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-colors touch-target hidden sm:flex"
      >
        <ChevronRight className="w-5 h-5 text-foreground" />
      </button>

      {/* Dots Indicator */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
        {banners.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`h-1.5 rounded-full transition-all ${
              index === currentSlide 
                ? 'w-6 bg-white' 
                : 'w-1.5 bg-white/50 hover:bg-white/70'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default HeroSlider;
