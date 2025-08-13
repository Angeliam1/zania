import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

const BrandShowcase = () => {
  const brands = [
    { name: 'TCL', logo: '📺', description: 'Smart TV Solutions' },
    { name: 'Skyworth', logo: '🖥️', description: 'Premium Displays' },
    { name: 'Samsung', logo: '📱', description: 'Innovation Leader' },
    { name: 'Tecno', logo: '📞', description: 'Smart Mobile Tech' },
    { name: 'Redmi', logo: '🔴', description: 'Value Performance' },
    { name: 'VITRON', logo: '⚡', description: 'Home Electronics' },
    { name: 'Haier', logo: '🏠', description: 'Smart Appliances' },
    { name: 'Glad', logo: '✨', description: 'Quality Essentials' },
  ];

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Trusted Brands</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            TCL, Skyworth, Samsung, Tecno, Redmi, VITRON, Haier, Glad, and more with local presence and affordable prices
          </p>
        </div>

        <Carousel className="w-full">
          <CarouselContent className="-ml-4">
            {brands.map((brand, index) => (
              <CarouselItem key={index} className="pl-4 md:basis-1/4 lg:basis-1/6">
                <Card className="group hover:shadow-lg transition-all duration-300 border border-gray-200">
                  <CardContent className="p-6 text-center">
                    <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">
                      {brand.logo}
                    </div>
                    <h3 className="font-bold text-gray-900 mb-2">{brand.name}</h3>
                    <p className="text-xs text-gray-500">{brand.description}</p>
                  </CardContent>
                </Card>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="left-4" />
          <CarouselNext className="right-4" />
        </Carousel>
      </div>
    </section>
  );
};

export default BrandShowcase;