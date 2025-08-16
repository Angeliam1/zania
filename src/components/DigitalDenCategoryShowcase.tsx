import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { digitalDenCategories } from '@/data/digitalDenProducts';
import { useCategories } from '@/hooks/useCategories';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import smartphonesImg from '@/assets/category-smartphones.jpg';
import laptopsImg from '@/assets/category-laptops.jpg';
import tvAudioImg from '@/assets/category-tv-audio.jpg';
import gamingImg from '@/assets/category-gaming.jpg';
import camerasImg from '@/assets/category-cameras.jpg';
import wearablesImg from '@/assets/category-wearables.jpg';

const DigitalDenCategoryShowcase = () => {
  const { categories: databaseCategories } = useCategories();
  
  const categoryImages: Record<string, string> = {
    'smartphones': smartphonesImg,
    'computers-laptops': laptopsImg,
    'tv-audio': tvAudioImg,
    'gaming': gamingImg,
    'cameras': camerasImg,
    'wearables': wearablesImg,
  };

  // Use database categories if available, otherwise fall back to hardcoded ones
  const categoriesToShow = databaseCategories && databaseCategories.length > 0 
    ? databaseCategories.map(dbCat => ({
        id: dbCat.name.toLowerCase().replace(/\s+/g, '-'),
        name: dbCat.name,
        icon: '🛍️',
        subcategories: ['Various items'],
        image_url: dbCat.image_url
      }))
    : digitalDenCategories;

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <Badge className="mb-4 bg-blue-600 text-white px-6 py-2 text-lg">
            🛍️ Shop by Category
          </Badge>
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Everything You Need, All in One Place
          </h2>
          <p className="text-gray-600 max-w-3xl mx-auto text-lg">
            From fresh groceries to electronics, household items to personal care - discover thousands of products across all categories
          </p>
        </div>

        <Carousel className="w-full">
          <CarouselContent className="-ml-4">
            {categoriesToShow.map((category) => (
              <CarouselItem key={category.id} className="pl-4 md:basis-1/2 lg:basis-1/3 xl:basis-1/4">
                <Card className="group hover:shadow-xl hover:scale-105 transition-all duration-300 border-2 border-gray-200 hover:border-blue-500 overflow-hidden">
                  <CardContent className="p-0">
                    {(category.image_url || categoryImages[category.id]) ? (
                      <div className="relative h-48 overflow-hidden bg-white">
                        <img 
                          src={category.image_url || categoryImages[category.id]} 
                          alt={category.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                        
                        <div className="absolute bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm p-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="text-lg font-bold text-gray-900 mb-1">
                                {category.name}
                              </h3>
                              <p className="text-gray-600 text-sm">
                                {category.subcategories.length} subcategories
                              </p>
                            </div>
                            <Link to={`/products?category=${category.name}`}>
                              <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white font-bold">
                                Shop Now
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-8 text-center relative">
                        <div className="text-6xl mb-4 group-hover:animate-bounce transition-all duration-300">
                          {category.icon}
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">
                          {category.name}
                        </h3>
                        <p className="text-gray-600 text-sm mb-6">
                          {category.subcategories.length} subcategories
                        </p>
                        <Link to={`/products?category=${category.name}`}>
                          <Button className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6">
                            Shop Now
                          </Button>
                        </Link>
                      </div>
                    )}
                    
                    <div className="p-4 bg-white">
                      <div className="space-y-2">
                        <h4 className="font-semibold text-blue-600 text-sm">Popular Items:</h4>
                        <div className="flex flex-wrap gap-1">
                          {category.subcategories.slice(0, 3).map((subcategory) => (
                            <Badge 
                              key={subcategory} 
                              variant="secondary" 
                              className="text-xs bg-green-100 text-green-700 hover:bg-green-200"
                            >
                              {subcategory}
                            </Badge>
                          ))}
                          {category.subcategories.length > 3 && (
                            <Badge variant="outline" className="text-xs text-gray-500">
                              +{category.subcategories.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="left-4" />
          <CarouselNext className="right-4" />
        </Carousel>

        {/* Quick Stats */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="text-center p-6 bg-blue-50 rounded-lg">
            <div className="text-3xl font-bold text-blue-600 mb-2">12+</div>
            <div className="text-gray-600">Categories</div>
          </div>
          <div className="text-center p-6 bg-blue-50 rounded-lg">
            <div className="text-3xl font-bold text-blue-600 mb-2">50+</div>
            <div className="text-gray-600">Subcategories</div>
          </div>
          <div className="text-center p-6 bg-blue-50 rounded-lg">
            <div className="text-3xl font-bold text-blue-600 mb-2">5000+</div>
            <div className="text-gray-600">Products</div>
          </div>
          <div className="text-center p-6 bg-blue-50 rounded-lg">
            <div className="text-3xl font-bold text-blue-600 mb-2">24/7</div>
            <div className="text-gray-600">Delivery</div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DigitalDenCategoryShowcase;