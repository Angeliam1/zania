import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';

const RecentlyViewed = () => {
  const { recentlyViewedIds, clearRecentlyViewed } = useRecentlyViewed();
  const { products } = useDatabaseProducts();

  const recentProducts = recentlyViewedIds
    .map(id => products.find(p => p.id === id))
    .filter(Boolean)
    .slice(0, 8);

  if (recentProducts.length === 0) return null;

  return (
    <section className="mx-3 md:mx-4 mt-4">
      <div className="bg-card rounded-2xl p-4 shadow-sm border border-border/30">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-primary/10 rounded-lg flex items-center justify-center">
              <Clock className="w-3.5 h-3.5 text-primary" />
            </div>
            <h2 className="text-sm font-bold text-foreground">Recently Viewed</h2>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={clearRecentlyViewed}
            className="text-muted-foreground hover:text-destructive text-xs h-7 px-2"
          >
            <X className="w-3 h-3 mr-1" />
            Clear
          </Button>
        </div>

        <Carousel className="w-full">
          <CarouselContent className="-ml-2">
            {recentProducts.map((product) => (
              <CarouselItem key={product!.id} className="pl-2 basis-1/3 md:basis-1/5 lg:basis-1/6">
                <Link to={`/product/${product!.id}`}>
                  <div className="group cursor-pointer">
                    <div className="aspect-square bg-muted/30 rounded-xl mb-2 overflow-hidden border border-border/30">
                      <img
                        src={product!.image_url || '/placeholder.svg'}
                        alt={product!.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <h3 className="text-[11px] font-medium line-clamp-2 mb-0.5 text-foreground/80 group-hover:text-primary transition-colors">
                      {product!.name}
                    </h3>
                    <p className="text-xs font-bold text-foreground">
                      KSh {product!.price?.toLocaleString()}
                    </p>
                  </div>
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
