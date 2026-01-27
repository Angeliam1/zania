import React, { useEffect, useState } from 'react';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import KilimallProductCard from './KilimallProductCard';
import { convertDatabaseProductToProduct } from '@/utils/productUtils';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';

const KilimallProductGrid = () => {
  const { products, loading, refetch } = useDatabaseProducts();

  // Subscribe to realtime product updates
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
      <div className="px-4 py-4">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {[...Array(10)].map((_, i) => (
            <Skeleton key={i} className="h-72 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  const displayProducts = products.map(convertDatabaseProductToProduct);

  return (
    <div className="px-3 md:px-4 py-4 pb-28 md:pb-8">
      <h2 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
        <span className="w-1 h-5 bg-primary rounded-full"></span>
        Recommended For You
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 md:gap-3">
        {displayProducts.map((product) => (
          <KilimallProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default KilimallProductGrid;
