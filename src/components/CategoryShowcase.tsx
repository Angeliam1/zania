
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

const CategoryShowcase = () => {
  const categories = [
    {
      id: 'electronics',
      title: 'Electronics',
      description: 'Latest smartphones, laptops, TVs and audio equipment',
      image: '📱',
      bgColor: 'bg-blue-50',
      products: ['iPhone 15 Pro', 'MacBook Air M3', 'Samsung Galaxy S24', 'Sony WH-1000XM5']
    },
    {
      id: 'appliances',
      title: 'Appliances',
      description: 'Kitchen and home appliances for modern living',
      image: '🏠',
      bgColor: 'bg-green-50',
      products: ['Breville Blender', 'LG Washing Machine', 'Samsung Microwave', 'Dyson Vacuum']
    },
    {
      id: 'beddings',
      title: 'Beddings',
      description: 'Premium bedsheets, duvets and pillows for comfort',
      image: '🛏️',
      bgColor: 'bg-purple-50',
      products: ['Cotton Bed Sheets', 'Memory Foam Pillow', 'Down Duvet', 'Bamboo Blanket']
    }
  ];

  return (
    <section className="py-24 bg-gradient-to-br from-gray-50 to-blue-50 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-20 animate-fade-in-up">
          <div className="inline-block px-6 py-2 bg-blue-100 text-blue-600 rounded-full mb-4 font-medium">
            🛍️ Premium Collections
          </div>
          <h2 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6">Shop by Category</h2>
          <p className="text-xl lg:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Discover our carefully curated collection of electronics, appliances, and beddings
          </p>
        </div>

        <Carousel className="w-full">
          <CarouselContent className="-ml-6">
            {categories.map((category, index) => (
              <CarouselItem key={category.id} className="pl-6 md:basis-1/2 lg:basis-1/3">
                <Card className="group hover:shadow-2xl hover:scale-105 transition-all duration-500 border-0 overflow-hidden card-hover">
                  <CardContent className="p-0 relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"></div>
                    <div className={`${category.bgColor} p-10 text-center relative`}>
                      <div className="text-7xl mb-6 group-hover:animate-bounce transition-all duration-300">{category.image}</div>
                      <h3 className="text-3xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">{category.title}</h3>
                      <p className="text-gray-600 mb-8 text-lg leading-relaxed">{category.description}</p>
                      <Link to={`/products/category/${category.title.toLowerCase().replace(/\s+/g, '-')}`}>
                        <Button className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 transition-all duration-300 transform hover:scale-110 shadow-lg hover:shadow-xl text-lg px-8 py-3">
                          Shop {category.title} <ArrowRight className="w-5 h-5 ml-2" />
                        </Button>
                      </Link>
                    </div>
                    
                    <div className="p-8 bg-white relative">
                      <h4 className="font-bold text-gray-900 mb-4 text-lg">Featured Products:</h4>
                      <ul className="space-y-3">
                        {category.products.map((product, productIndex) => (
                          <li key={productIndex} className="text-gray-700 flex items-center hover:text-blue-600 transition-colors duration-200">
                            <div className="w-3 h-3 bg-gradient-to-r from-blue-600 to-blue-700 rounded-full mr-3 group-hover:animate-pulse"></div>
                            <span className="font-medium">{product}</span>
                          </li>
                        ))}
                      </ul>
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

export default CategoryShowcase;
