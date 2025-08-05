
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
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Shop by Category</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Discover our carefully curated collection of electronics, appliances, and beddings
          </p>
        </div>

        <Carousel className="w-full">
          <CarouselContent className="-ml-4">
            {categories.map((category, index) => (
              <CarouselItem key={category.id} className="pl-4 md:basis-1/2 lg:basis-1/3">
                <Card className="group hover:shadow-xl transition-all duration-300 border-0 overflow-hidden">
                  <CardContent className="p-0">
                    <div className={`${category.bgColor} p-8 text-center`}>
                      <div className="text-6xl mb-4">{category.image}</div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">{category.title}</h3>
                      <p className="text-gray-600 mb-6">{category.description}</p>
                      <Link to={`/products?category=${category.title}`}>
                        <Button className="bg-blue-600 hover:bg-blue-700">
                          Shop {category.title} <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                      </Link>
                    </div>
                    
                    <div className="p-6 bg-white">
                      <h4 className="font-semibold text-gray-900 mb-3">Featured Products:</h4>
                      <ul className="space-y-2">
                        {category.products.map((product, productIndex) => (
                          <li key={productIndex} className="text-sm text-gray-600 flex items-center">
                            <div className="w-2 h-2 bg-blue-600 rounded-full mr-2"></div>
                            {product}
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
