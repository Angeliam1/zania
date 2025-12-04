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
    <div className="px-4 py-4 pb-24">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
        {displayProducts.map((product) => (
          <KilimallProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default KilimallProductGrid;
