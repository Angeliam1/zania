import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';

const PromotionalBanners = () => {
  const banners = [
    {
      id: 1,
      title: "Flash Sale",
      subtitle: "Up to 70% OFF",
      description: "Electronics & Gadgets",
      bgColor: "bg-gradient-to-r from-red-500 to-red-600",
      textColor: "text-white",
      badge: "Limited Time",
      cta: "Shop Now",
      link: "/deals",
      icon: "⚡"
    },
    {
      id: 2,
      title: "New Arrivals",
      subtitle: "Latest Tech",
      description: "iPhone 15 & MacBook Air M3",
      bgColor: "bg-gradient-to-r from-blue-500 to-blue-600",
      textColor: "text-white",
      badge: "Just In",
      cta: "Explore",
      link: "/products?category=Electronics",
      icon: "🆕"
    },
    {
      id: 3,
      title: "Home Appliances",
      subtitle: "Save Big",
      description: "Kitchen & Laundry deals",
      bgColor: "bg-gradient-to-r from-green-500 to-green-600",
      textColor: "text-white",
      badge: "Best Value",
      cta: "View Deals",
      link: "/products?category=Appliances",
      icon: "🏠"
    }
  ];

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Special Offers</h2>
          <p className="text-gray-600">Don't miss these amazing deals</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {banners.map((banner) => (
            <Card key={banner.id} className="group hover:shadow-xl transition-all duration-300 overflow-hidden border-0">
              <CardContent className={`p-8 ${banner.bgColor} ${banner.textColor} relative`}>
                <div className="absolute top-4 right-4">
                  <Badge variant="secondary" className="bg-white/20 text-white">
                    {banner.badge}
                  </Badge>
                </div>
                
                <div className="text-4xl mb-4">{banner.icon}</div>
                <h3 className="text-2xl font-bold mb-2">{banner.title}</h3>
                <p className="text-3xl font-black mb-2">{banner.subtitle}</p>
                <p className="mb-6 opacity-90">{banner.description}</p>
                
                <Link to={banner.link}>
                  <Button 
                    variant="secondary" 
                    className="bg-white text-gray-900 hover:bg-gray-100 font-bold"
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