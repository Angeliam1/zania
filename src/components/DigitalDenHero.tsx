import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const DigitalDenHero = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  
  const banners = [
    {
      id: 1,
      title: "Get the Latest Electronics",
      subtitle: "Premium Smartphones & Laptops",
      description: "Discover cutting-edge technology at unbeatable prices. Free delivery on orders over KSh 2000.",
      bgColor: "bg-gradient-to-r from-blue-600 to-blue-700",
      textColor: "text-white",
      badge: "New Arrivals",
      cta: "Shop Electronics",
      link: "/products"
    },
    {
      id: 2,
      title: "Gaming Excellence",
      subtitle: "High-Performance Gaming Gear",
      description: "Elevate your gaming experience with our premium collection of gaming laptops and accessories.",
      bgColor: "bg-gradient-to-r from-purple-600 to-indigo-700",
      textColor: "text-white",
      badge: "Gaming",
      cta: "Explore Gaming",
      link: "/products?category=Gaming"
    },
    {
      id: 3,
      title: "Daily Offers",
      subtitle: "Best Deals on Tech",
      description: "Limited-time offers on selected electronics. Shop now while stocks last!",
      bgColor: "bg-gradient-to-r from-orange-500 to-red-600",
      textColor: "text-white",
      badge: "Limited Time",
      cta: "View Deals",
      link: "/deals"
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
                      <div className="max-w-2xl py-6">
                        <Badge className="mb-4 bg-white/20 text-white hover:bg-white/30 border-white/30 text-xs">
                          {banners[currentSlide].badge}
                        </Badge>
                        <h1 className="text-xl md:text-3xl lg:text-4xl font-bold mb-3 leading-tight">
                          {banners[currentSlide].title}
                        </h1>
                        <h2 className="text-lg md:text-2xl lg:text-3xl font-bold mb-4 text-yellow-200">
                          {banners[currentSlide].subtitle}
                        </h2>
                        <p className="text-sm md:text-base mb-6 opacity-90 max-w-lg leading-relaxed">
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

        {/* Quick Navigation - Clean Style */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { title: "All Products", icon: "📱", link: "/products" },
            { title: "Laptops", icon: "💻", link: "/products?category=Laptops" },
            { title: "Gaming", icon: "🎮", link: "/products?category=Gaming" },
            { title: "Accessories", icon: "🎧", link: "/products?category=Accessories" }
          ].map((item, index) => (
            <Link key={index} to={item.link}>
              <Card className="bg-white hover:bg-gray-50 border border-gray-200 hover:shadow-sm transition-all duration-200 cursor-pointer">
                <CardContent className="p-4 text-center">
                  <div className="text-xl mb-2">{item.icon}</div>
                  <p className="text-sm font-medium text-gray-900">{item.title}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default DigitalDenHero;