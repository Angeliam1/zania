import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';

const RecentlyViewed = () => {
  const { recentlyViewedIds, clearRecentlyViewed } = useRecentlyViewed();
  const { products } = useDatabaseProducts();

  // Get product details for recently viewed items
  const recentProducts = recentlyViewedIds
    .map(id => products.find(p => p.id === id))
    .filter(Boolean)
    .slice(0, 8);

  if (recentProducts.length === 0) {
    return null;
  }

  return (
    <section className="py-6 bg-white">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-bold">Recently Viewed</h2>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={clearRecentlyViewed}
            className="text-muted-foreground hover:text-destructive"
          >
            <X className="w-4 h-4 mr-1" />
            Clear
          </Button>
        </div>

        <Carousel className="w-full">
          <CarouselContent className="-ml-2">
            {recentProducts.map((product) => (
              <CarouselItem key={product!.id} className="pl-2 basis-1/2 md:basis-1/4 lg:basis-1/6">
                <Link to={`/product/${product!.id}`}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                    <CardContent className="p-3">
                      <div className="aspect-square bg-gray-100 rounded-lg mb-2 overflow-hidden">
                        <img
                          src={product!.image_url || '/placeholder.svg'}
                          alt={product!.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <h3 className="text-xs font-medium line-clamp-2 mb-1">
                        {product!.name}
                      </h3>
                      <p className="text-sm font-bold text-primary">
                        KSh {product!.price?.toLocaleString()}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="hidden md:flex" />
          <CarouselNext className="hidden md:flex" />
        </Carousel>
      </div>
    </section>
  );
};

export default RecentlyViewed;
