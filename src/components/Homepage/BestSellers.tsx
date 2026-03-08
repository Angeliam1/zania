import React from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, Star, ShoppingCart, ArrowRight } from 'lucide-react';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { convertDatabaseProductToProduct } from '@/utils/productUtils';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/hooks/use-toast';

const BestSellers = () => {
  const { products, loading } = useDatabaseProducts();
  const { addItem } = useCart();

  const bestSellers = [...products]
    .sort((a, b) => (b.stock_quantity ?? 0) - (a.stock_quantity ?? 0))
    .slice(0, 6)
    .map(convertDatabaseProductToProduct);

  const handleAddToCart = (e: React.MouseEvent, product: any) => {
    e.preventDefault();
    e.stopPropagation();
    const success = addItem(product);
    if (success) {
      toast({ title: "Added to cart", description: `${product.name} added.` });
    }
  };

  if (loading) {
    return (
      <section className="px-3 md:px-4 lg:px-6 py-6">
        <Skeleton className="h-7 w-40 mb-4" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-2xl" />
          ))}
        </div>
      </section>
    );
  }

  if (bestSellers.length === 0) return null;

  return (
    <section className="px-3 md:px-4 lg:px-6 py-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-accent/20 rounded-xl flex items-center justify-center">
            <TrendingUp className="w-4 h-4 text-foreground" />
          </div>
          <div>
            <h2 className="text-lg font-black text-foreground tracking-tight">Best Sellers</h2>
            <p className="text-xs text-muted-foreground">Top rated products this month</p>
          </div>
        </div>
        <Link to="/products" className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
          View All <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 md:gap-3">
        {bestSellers.map((product, index) => (
          <Link key={product.id} to={`/product/${product.id}`} className="group">
            <div className="bg-card rounded-2xl overflow-hidden border border-border/40 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 h-full flex flex-col">
              <div className="relative aspect-square bg-muted/30 p-3">
              {index < 3 && (
                  <Badge className="absolute top-2 left-2 bg-primary text-primary-foreground text-[10px] font-black px-1.5 py-0.5 z-10">
                    #{index + 1}
                  </Badge>
                )}
                {product.image && product.image !== '/placeholder.svg' ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-3xl">📦</div>
                )}
              </div>
              <div className="p-3 flex-1 flex flex-col">
                <h3 className="text-xs font-semibold text-foreground line-clamp-2 mb-1.5 leading-snug">
                  {product.name}
                </h3>
                <div className="flex items-center gap-1 mb-1.5">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-2.5 h-2.5 ${i < Math.floor(product.rating) ? 'fill-accent text-accent' : 'text-muted-foreground/20'}`} />
                    ))}
                  </div>
                  <span className="text-[9px] text-muted-foreground">({product.reviews})</span>
                </div>
                <p className="font-black text-sm text-foreground mt-auto">
                  KSh {product.price.toLocaleString()}
                </p>
                {product.originalPrice && product.originalPrice > product.price && (
                  <p className="text-[10px] text-muted-foreground line-through">
                    KSh {product.originalPrice.toLocaleString()}
                  </p>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default BestSellers;
