import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const MicrolessHero = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  
  const banners = [
    {
      id: 1,
      title: "LIMITED-TIME OFFERS",
      subtitle: "ON PREMIUM CASES",
      description: "Great savings on selected premium phone cases and accessories. Don't miss out!",
      bgColor: "bg-gradient-to-r from-orange-500 to-red-500",
      textColor: "text-white",
      badge: "Flash Sale",
      cta: "Shop Now",
      link: "/deals",
      timeLeft: "Ends in 2 days",
      savings: "Up to 70% off"
    },
    {
      id: 2,
      title: "CLEARANCE SALE",
      subtitle: "ELECTRONICS & MORE",
      description: "Massive discounts on laptops, gaming gear, headphones and electronics essentials.",
      bgColor: "bg-gradient-to-r from-purple-600 to-indigo-600",
      textColor: "text-white",
      badge: "Limited Stock",
      cta: "Browse Deals",
      link: "/products?category=Electronics",
      timeLeft: "While stocks last",
      savings: "Save big"
    },
    {
      id: 3,
      title: "NEW ARRIVALS",
      subtitle: "LATEST SMARTPHONES",
      description: "Get your hands on the newest iPhone 15, Samsung Galaxy S24 and more cutting-edge devices.",
      bgColor: "bg-gradient-to-r from-blue-600 to-cyan-600",
      textColor: "text-white",
      badge: "Just In",
      cta: "Explore New",
      link: "/products?category=Smartphones",
      timeLeft: "Get them first",
      savings: "Latest tech"
    }
  ];

  // Auto-rotate banners
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % banners.length);
    }, 6000);

    return () => clearInterval(interval);
  }, [banners.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % banners.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + banners.length) % banners.length);
  };

  return (
    <section className="bg-white">
      <div className="container mx-auto px-4 py-6">
        {/* Main Hero Banner */}
        <div className="relative mb-6">
          <Card className="overflow-hidden border border-gray-200 shadow-lg">
            <CardContent className="p-0 relative">
              <div className="relative h-48 md:h-64 lg:h-80">
                <div 
                  className={`absolute inset-0 ${banners[currentSlide].bgColor} ${banners[currentSlide].textColor}`}
                >
                  <div className="absolute inset-0 flex items-center">
                    <div className="container mx-auto px-6 md:px-12 max-w-4xl">
                      <div className="max-w-2xl">
                        <Badge className="mb-3 bg-white/20 text-white hover:bg-white/30 border-white/30 text-xs">
                          {banners[currentSlide].badge}
                        </Badge>
                        <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold mb-2 leading-tight">
                          {banners[currentSlide].title}
                        </h1>
                        <h2 className="text-xl md:text-3xl lg:text-4xl font-bold mb-3 text-yellow-200">
                          {banners[currentSlide].subtitle}
                        </h2>
                        <p className="text-sm md:text-base mb-4 opacity-90 max-w-lg leading-relaxed">
                          {banners[currentSlide].description}
                        </p>
                        <div className="flex flex-col sm:flex-row gap-3 items-start">
                          <Link to={banners[currentSlide].link}>
                            <Button 
                              size="lg"
                              className="bg-white text-gray-900 hover:bg-gray-100 font-semibold px-6 text-sm"
                            >
                              {banners[currentSlide].cta}
                            </Button>
                          </Link>
                          <div className="text-xs opacity-80 mt-1">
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
                className="absolute left-3 top-1/2 transform -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white border-white/20"
                onClick={prevSlide}
              >
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-3 top-1/2 transform -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white border-white/20"
                onClick={nextSlide}
              >
                <ChevronRight className="h-5 w-5" />
              </Button>

              {/* Dots Indicator */}
              <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 flex space-x-2">
                {banners.map((_, index) => (
                  <button
                    key={index}
                    className={`w-2 h-2 rounded-full transition-all ${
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

        {/* Quick Access Cards - Microless Style */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { title: "Daily Offers", icon: "🔥", color: "bg-red-50 border-red-200 text-red-700", link: "/deals" },
            { title: "New Arrivals", icon: "✨", color: "bg-blue-50 border-blue-200 text-blue-700", link: "/products?new=true" },
            { title: "Best Selling", icon: "🏆", color: "bg-green-50 border-green-200 text-green-700", link: "/products?featured=true" },
            { title: "Clearance", icon: "💸", color: "bg-orange-50 border-orange-200 text-orange-700", link: "/clearance" }
          ].map((item, index) => (
            <Link key={index} to={item.link}>
              <Card className={`${item.color} hover:shadow-md transition-all duration-200 border cursor-pointer`}>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl mb-2">{item.icon}</div>
                  <p className="text-sm font-medium">{item.title}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default MicrolessHero;