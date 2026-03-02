import React, { useEffect } from 'react';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import KilimallProductCard from './KilimallProductCard';
import { convertDatabaseProductToProduct } from '@/utils/productUtils';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';
import { Sparkles } from 'lucide-react';

const KilimallProductGrid = () => {
  const { products, loading, refetch } = useDatabaseProducts();

  useEffect(() => {
    const channel = supabase
      .channel('products-realtime')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'products'
      }, () => {
        refetch();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [refetch]);

  if (loading) {
    return (
      <div className="px-3 md:px-4 py-6">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {[...Array(10)].map((_, i) => (
            <Skeleton key={i} className="h-72 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  const displayProducts = products.map(convertDatabaseProductToProduct);

  return (
    <div className="px-3 md:px-4 py-6 pb-28 md:pb-8">
      <div className="flex items-center gap-2.5 mb-4">
        <div className="w-8 h-8 bg-primary/10 rounded-xl flex items-center justify-center">
          <Sparkles className="w-4 h-4 text-primary" />
        </div>
        <div>
          <h2 className="text-lg font-black text-foreground tracking-tight">Recommended For You</h2>
          <p className="text-xs text-muted-foreground">Curated picks based on trending products</p>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 md:gap-3">
        {displayProducts.map((product) => (
          <KilimallProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default KilimallProductGrid;
