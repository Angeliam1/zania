import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { ArrowRight, Zap, Star, TrendingUp, Smartphone, Laptop, Gamepad2, Headphones } from 'lucide-react';

const DigitalDenHero = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  
  const heroSlides = [
    {
      id: 1,
      title: "Next-Gen Technology",
      subtitle: "Premium Electronics Collection",
      description: "Discover cutting-edge smartphones, laptops, and accessories with industry-leading warranties.",
      badge: "New Arrivals",
      ctaText: "Explore Collection",
      link: "/products",
      accent: "from-blue-600 to-purple-600"
    },
    {
      id: 2,
      title: "Smart Productivity",
      subtitle: "Professional Work Solutions",
      description: "Power up your productivity with premium laptops, tablets, and professional accessories.",
      badge: "Professional",
      ctaText: "Shop Professional",
      link: "/products?category=Laptops",
      accent: "from-teal-500 to-blue-600"
    },
    {
      id: 3,
      title: "Smart Savings",
      subtitle: "Best Deals on Tech",
      description: "Limited-time offers on premium electronics. Up to 40% off selected items.",
      badge: "Flash Sale",
      ctaText: "View Deals",
      link: "/deals",
      accent: "from-orange-500 to-red-500"
    }
  ];

  const categories = [
    { 
      name: "Smartphones", 
      icon: Smartphone, 
      count: "500+", 
      link: "/products?category=Smartphones",
      color: "from-blue-500 to-cyan-500"
    },
    { 
      name: "Laptops", 
      icon: Laptop, 
      count: "200+", 
      link: "/products?category=Laptops",
      color: "from-purple-500 to-indigo-500"
    },
    { 
      name: "Tablets", 
      icon: Smartphone, 
      count: "150+", 
      link: "/products?category=Tablets",
      color: "from-teal-500 to-cyan-500"
    },
    { 
      name: "Audio", 
      icon: Headphones, 
      count: "300+", 
      link: "/products?category=Audio",
      color: "from-orange-500 to-amber-500"
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [heroSlides.length]);

  const currentHero = heroSlides[currentSlide];

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 to-blue-50/30">
      <div className="container mx-auto px-4 py-8 lg:py-16">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Hero Content */}
          <div className="space-y-8 order-2 lg:order-1">
            <div className="space-y-6">
              <Badge className="inline-flex items-center space-x-2 px-4 py-2 bg-white/90 text-primary border border-primary/20">
                <Zap className="w-4 h-4" />
                <span>{currentHero.badge}</span>
              </Badge>
              
              <div className="space-y-4">
                <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 leading-tight">
                  {currentHero.title}
                </h1>
                <h2 className={`text-2xl lg:text-3xl font-semibold bg-gradient-to-r ${currentHero.accent} bg-clip-text text-transparent`}>
                  {currentHero.subtitle}
                </h2>
                <p className="text-lg text-gray-600 leading-relaxed max-w-lg">
                  {currentHero.description}
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                 <Link to={currentHero.link}>
                   <Button size="lg" className="bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-600 hover:to-blue-700 text-white border-0 px-8 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 group">
                     {currentHero.ctaText}
                     <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                   </Button>
                 </Link>
                <Button variant="outline" size="lg" className="border-2">
                  Learn More
                </Button>
              </div>
            </div>

            {/* Trust Indicators */}
            <div className="flex items-center space-x-8 pt-8 border-t border-gray-200">
              <div className="flex items-center space-x-2">
                <div className="flex -space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <span className="text-sm text-gray-600">4.9/5 Rating</span>
              </div>
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-green-500" />
                <span className="text-sm text-gray-600">50K+ Happy Customers</span>
              </div>
            </div>
          </div>

          {/* Hero Visual */}
          <div className="order-1 lg:order-2">
            <Card className="glass hover-lift">
              <CardContent className="p-8">
                <div className={`h-80 rounded-2xl bg-gradient-to-br ${currentHero.accent} flex items-center justify-center relative overflow-hidden`}>
                  <div className="absolute inset-0 bg-black/10"></div>
                  <div className="relative z-10 text-center text-white">
                    <div className="text-6xl mb-4">🚀</div>
                    <h3 className="text-2xl font-bold mb-2">Digital Excellence</h3>
                    <p className="opacity-90">Premium Tech Solutions</p>
                  </div>
                  
                  {/* Floating elements */}
                  <div className="absolute top-4 right-4 w-3 h-3 bg-white/30 rounded-full animate-bounce"></div>
                  <div className="absolute bottom-8 left-8 w-2 h-2 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: '0.5s' }}></div>
                  <div className="absolute top-1/2 left-4 w-4 h-4 bg-white/20 rounded-full animate-bounce" style={{ animationDelay: '1s' }}></div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Category Quick Access */}
        <div className="mt-16 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map((category, index) => {
            const IconComponent = category.icon;
            return (
              <Link key={index} to={category.link}>
                <Card className="hover-lift group cursor-pointer border-0 shadow-sm">
                  <CardContent className="p-6 text-center">
                    <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br ${category.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                      <IconComponent className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-1">{category.name}</h3>
                    <p className="text-sm text-gray-500">{category.count} products</p>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        {/* Slide indicators */}
        <div className="flex justify-center mt-8 space-x-2">
          {heroSlides.map((_, index) => (
            <button
              key={index}
              className={`w-3 h-3 rounded-full transition-all ${
                index === currentSlide 
                  ? 'bg-primary w-8' 
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
              onClick={() => setCurrentSlide(index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default DigitalDenHero;