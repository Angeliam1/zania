import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const PromotionalBanners = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  
  const banners = [
    {
      id: 1,
      title: "LIMITED-TIME OFFERS",
      subtitle: "ON PREMIUM CASES",
      description: "Up to 70% off selected phone cases and accessories",
      bgColor: "bg-gradient-to-r from-purple-600 via-purple-700 to-indigo-700",
      textColor: "text-white",
      badge: "Flash Sale",
      cta: "Shop Now",
      link: "/deals",
      timeLeft: "Ends in 2 days",
      image: "/api/placeholder/800/300"
    },
    {
      id: 2,
      title: "CLEARANCE SALE",
      subtitle: "LAPTOPS & GAMING",
      description: "Massive savings on laptops, gaming gear & electronics",
      bgColor: "bg-gradient-to-r from-red-600 via-orange-600 to-yellow-600",
      textColor: "text-white",
      badge: "Limited Stock",
      cta: "Browse Deals",
      link: "/products?category=Electronics",
      timeLeft: "While stocks last",
      image: "/api/placeholder/800/300"
    },
    {
      id: 3,
      title: "NEW ARRIVALS",
      subtitle: "LATEST SMARTPHONES",
      description: "iPhone 15 Pro, Samsung Galaxy S24, and more just arrived",
      bgColor: "bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600",
      textColor: "text-white",
      badge: "Just In",
      cta: "Explore",
      link: "/products?category=Smartphones",
      timeLeft: "Get them first",
      image: "/api/placeholder/800/300"
    },
    {
      id: 4,
      title: "WEEKEND SPECIAL",
      subtitle: "HOME APPLIANCES",
      description: "Smart home devices, kitchen appliances & more",
      bgColor: "bg-gradient-to-r from-green-600 via-emerald-600 to-cyan-600",
      textColor: "text-white",
      badge: "Weekend Only",
      cta: "Shop Special",
      link: "/products?category=Appliances",
      timeLeft: "This weekend only",
      image: "/api/placeholder/800/300"
    }
  ];

  // Auto-rotate banners
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % banners.length);
    }, 5000); // Change slide every 5 seconds

    return () => clearInterval(interval);
  }, [banners.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % banners.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + banners.length) % banners.length);
  };

  return (
    <section className="py-8">
      <div className="container mx-auto px-4">
        {/* Hero Carousel */}
        <div className="relative mb-8">
          <Card className="overflow-hidden border-0 shadow-lg">
            <CardContent className="p-0 relative">
              <div className="relative h-64 md:h-80 lg:h-96">
                <div 
                  className={`absolute inset-0 ${banners[currentSlide].bgColor} ${banners[currentSlide].textColor}`}
                  style={{
                    backgroundImage: `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)), url(${banners[currentSlide].image})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center'
                  }}
                >
                  <div className="absolute inset-0 flex items-center">
                    <div className="container mx-auto px-8 md:px-12">
                      <div className="max-w-2xl">
                        <Badge className="mb-4 bg-white/20 text-white hover:bg-white/30 border-white/30">
                          {banners[currentSlide].badge}
                        </Badge>
                        <h1 className="text-3xl md:text-5xl lg:text-6xl font-black mb-2 leading-tight">
                          {banners[currentSlide].title}
                        </h1>
                        <h2 className="text-2xl md:text-4xl lg:text-5xl font-bold mb-4 text-yellow-300">
                          {banners[currentSlide].subtitle}
                        </h2>
                        <p className="text-lg md:text-xl mb-6 opacity-90 max-w-lg">
                          {banners[currentSlide].description}
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 items-start">
                          <Link to={banners[currentSlide].link}>
                            <Button 
                              size="lg"
                              className="bg-white text-gray-900 hover:bg-gray-100 font-bold px-8"
                            >
                              {banners[currentSlide].cta}
                            </Button>
                          </Link>
                          <div className="text-sm opacity-80">
                            ⏰ {banners[currentSlide].timeLeft}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Navigation Arrows */}
              <Button
                variant="ghost"
                size="icon"
                className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white"
                onClick={prevSlide}
              >
                <ChevronLeft className="h-6 w-6" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white"
                onClick={nextSlide}
              >
                <ChevronRight className="h-6 w-6" />
              </Button>

              {/* Dots Indicator */}
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                {banners.map((_, index) => (
                  <button
                    key={index}
                    className={`w-3 h-3 rounded-full transition-all ${
                      index === currentSlide 
                        ? 'bg-white' 
                        : 'bg-white/50 hover:bg-white/70'
                    }`}
                    onClick={() => setCurrentSlide(index)}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Secondary Offers Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {banners.slice(0, 3).map((banner) => (
            <Card key={`secondary-${banner.id}`} className="group hover:shadow-xl transition-all duration-300 overflow-hidden">
              <CardContent className={`p-6 ${banner.bgColor} ${banner.textColor} relative h-32`}>
                <div className="absolute top-3 right-3">
                  <Badge variant="secondary" className="bg-white/20 text-white text-xs">
                    {banner.badge}
                  </Badge>
                </div>
                
                <h3 className="text-lg font-bold mb-1">{banner.title}</h3>
                <p className="text-xl font-black mb-2">{banner.subtitle}</p>
                <p className="text-xs opacity-90 mb-3">{banner.description}</p>
                
                <Link to={banner.link}>
                  <Button 
                    size="sm"
                    variant="secondary" 
                    className="bg-white text-gray-900 hover:bg-gray-100 font-semibold text-xs"
                  >
                    {banner.cta}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PromotionalBanners;