import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Banner {
  id: number;
  title: string;
  subtitle: string;
  ctaText: string;
  link: string;
  bgGradient: string;
  emoji: string;
}

const banners: Banner[] = [
  {
    id: 1,
    title: "Flash Sale 🔥",
    subtitle: "Up to 40% OFF on Electronics",
    ctaText: "Shop Now",
    link: "/deals",
    bgGradient: "from-orange-500 via-red-500 to-pink-500",
    emoji: "⚡"
  },
  {
    id: 2,
    title: "New Arrivals",
    subtitle: "Latest Smartphones & Gadgets",
    ctaText: "Explore",
    link: "/products?category=Smartphones",
    bgGradient: "from-blue-600 via-indigo-600 to-purple-600",
    emoji: "📱"
  },
  {
    id: 3,
    title: "Free Delivery",
    subtitle: "On orders above KSh 2,000",
    ctaText: "Order Now",
    link: "/products",
    bgGradient: "from-green-500 via-teal-500 to-cyan-500",
    emoji: "🚚"
  },
  {
    id: 4,
    title: "Home Appliances",
    subtitle: "Transform Your Home Today",
    ctaText: "View All",
    link: "/products?category=Home%20Appliances",
    bgGradient: "from-purple-600 via-pink-500 to-rose-500",
    emoji: "🏠"
  }
];

const BannerCarousel = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % banners.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % banners.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + banners.length) % banners.length);
  };

  return (
    <div className="relative overflow-hidden rounded-xl mx-4 mt-4">
      <div 
        className="flex transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${currentSlide * 100}%)` }}
      >
        {banners.map((banner) => (
          <Link 
            key={banner.id} 
            to={banner.link}
            className="min-w-full"
          >
            <div className={`bg-gradient-to-r ${banner.bgGradient} rounded-xl p-6 md:p-8 text-white relative overflow-hidden`}>
              {/* Background decoration */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
              
              <div className="relative z-10 flex items-center justify-between">
                <div className="space-y-2">
                  <div className="text-4xl md:text-5xl">{banner.emoji}</div>
                  <h2 className="text-xl md:text-2xl font-bold">{banner.title}</h2>
                  <p className="text-white/90 text-sm md:text-base">{banner.subtitle}</p>
                  <span className="inline-block mt-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-sm font-medium hover:bg-white/30 transition-colors">
                    {banner.ctaText} →
                  </span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Navigation Arrows */}
      <button 
        onClick={prevSlide}
        className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button 
        onClick={nextSlide}
        className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Dots Indicator */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
        {banners.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`h-2 rounded-full transition-all ${
              index === currentSlide 
                ? 'w-6 bg-white' 
                : 'w-2 bg-white/50 hover:bg-white/70'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default BannerCarousel;
