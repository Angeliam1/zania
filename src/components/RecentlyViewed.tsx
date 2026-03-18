import React from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';

const RecentlyViewed = () => {
  const { recentlyViewedIds, clearRecentlyViewed } = useRecentlyViewed();
  const { products } = useDatabaseProducts();

  const recentProducts = recentlyViewedIds
    .map(id => products.find(p => p.id === id))
    .filter(Boolean)
    .slice(0, 8);

  if (recentProducts.length === 0) return null;

  return (
    <section className="px-3 md:px-4 lg:px-6 py-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm md:text-base font-bold text-foreground">Recently Viewed</h2>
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
      <div className="flex gap-2.5 overflow-x-auto scrollbar-hide pb-1">
        {recentProducts.map((product) => (
          <Link key={product!.id} to={`/product/${product!.id}`} className="shrink-0 w-28 group">
            <div className="aspect-square bg-card rounded-xl border border-border/30 overflow-hidden mb-1.5">
              <img
                src={product!.image_url || '/placeholder.svg'}
                alt={product!.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <p className="text-[10px] text-muted-foreground line-clamp-2 leading-tight">{product!.name}</p>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default RecentlyViewed;
