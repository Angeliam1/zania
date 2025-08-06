import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, ShoppingCart } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useProducts } from '@/hooks/useProducts';
import { toast } from '@/hooks/use-toast';
import PricingDisplay from './Products/PricingDisplay';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

const FlashDeals = () => {
  const { addItem } = useCart();
  const { featuredProducts: products } = useProducts();
  const [timeLeft, setTimeLeft] = useState({
    hours: 23,
    minutes: 45,
    seconds: 30
  });

  // Flash deals countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Create flash deals with heavy discounts
  const flashDeals = products.slice(0, 6).map(product => ({
    ...product,
    originalPrice: Math.round(product.price * 1.4), // 40% discount
    flashPrice: product.price,
    stock: Math.floor(Math.random() * 20) + 5, // Random stock between 5-25
    sold: Math.floor(Math.random() * 50) + 10 // Random sold count
  }));

  const handleAddToCart = (product: any) => {
    addItem({ ...product, price: product.flashPrice });
    toast({
      title: "Flash Deal Added!",
      description: `${product.name} added to cart at flash price!`,
    });
  };

  return (
    <section className="py-16 bg-gradient-to-r from-red-50 to-orange-50">
      <div className="container mx-auto px-4">
        {/* Header with Countdown */}
        <div className="text-center mb-12">
          <div className="flex justify-center items-center mb-4">
            <Badge variant="flashSale" className="text-lg px-6 py-2 mr-4">
              ⚡ FLASH DEALS
            </Badge>
            <div className="flex items-center space-x-2 bg-black text-white px-4 py-2 rounded-lg">
              <Clock className="w-5 h-5" />
              <span className="font-mono text-lg">
                {String(timeLeft.hours).padStart(2, '0')}:
                {String(timeLeft.minutes).padStart(2, '0')}:
                {String(timeLeft.seconds).padStart(2, '0')}
              </span>
            </div>
          </div>
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Lightning Deals - Up to 40% OFF!
          </h2>
          <p className="text-gray-600">Limited time offers that won't last long</p>
        </div>

        <Carousel className="w-full">
          <CarouselContent className="-ml-4">
            {flashDeals.map((deal) => (
              <CarouselItem key={deal.id} className="pl-4 md:basis-1/2 lg:basis-1/3">
                <Card className="group hover:shadow-xl transition-all duration-300 border-2 border-red-200 overflow-hidden">
                  <CardContent className="p-0">
                    <div className="relative bg-gradient-to-br from-red-500 to-orange-500 text-white p-4">
                      <Badge variant="flashSale" className="absolute top-2 left-2">
                        FLASH SALE
                      </Badge>
                      <div className="text-center mt-8">
                        <div className="text-5xl mb-2">⚡</div>
                        <div className="text-xs">LIMITED STOCK</div>
                      </div>
                    </div>
                    
                    <div className="p-6">
                      <h3 className="font-bold text-lg mb-2 group-hover:text-blue-600 transition-colors">
                        {deal.name}
                      </h3>
                      
                      {/* Flash Deal Pricing */}
                      <PricingDisplay 
                        price={deal.flashPrice}
                        originalPrice={deal.originalPrice}
                        size="md"
                      />
                      
                      {/* Stock Progress */}
                      <div className="mt-4 mb-4">
                        <div className="flex justify-between text-sm mb-1">
                          <span>Stock: {deal.stock} left</span>
                          <span className="text-orange-600">{deal.sold} sold</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-gradient-to-r from-orange-400 to-red-500 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${(deal.sold / (deal.sold + deal.stock)) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                      
                      <Button 
                        className="w-full bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white font-bold"
                        onClick={() => handleAddToCart(deal)}
                      >
                        <ShoppingCart className="w-4 h-4 mr-2" />
                        Grab Flash Deal
                      </Button>
                    </div>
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

export default FlashDeals;