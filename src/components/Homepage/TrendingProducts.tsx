import React from 'react';
import { Link } from 'react-router-dom';
import { Flame, ArrowRight } from 'lucide-react';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { convertDatabaseProductToProduct } from '@/utils/productUtils';
import KilimallProductCard from '@/components/Kilimall/KilimallProductCard';
import { Skeleton } from '@/components/ui/skeleton';

const TrendingProducts = () => {
  const { products, loading } = useDatabaseProducts();

  // Trending = featured or recently updated products
  const trending = [...products]
    .filter(p => p.stock_quantity > 0)
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    .slice(0, 8)
    .map(convertDatabaseProductToProduct);

  if (loading) {
    return (
      <section className="px-3 md:px-4 lg:px-6 py-6">
        <Skeleton className="h-7 w-40 mb-4" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-72 rounded-2xl" />
          ))}
        </div>
      </section>
    );
  }

  if (trending.length === 0) return null;

  return (
    <section className="px-3 md:px-4 lg:px-6 py-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-orange-500/10 rounded-xl flex items-center justify-center">
            <Flame className="w-4 h-4 text-orange-500" />
          </div>
          <div>
            <h2 className="text-lg font-black text-foreground tracking-tight">Trending Now</h2>
            <p className="text-xs text-muted-foreground">Hot products people are buying</p>
          </div>
        </div>
        <Link to="/products" className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
          See All <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 md:gap-3">
        {trending.map((product) => (
          <KilimallProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
};

export default TrendingProducts;
