import React from 'react';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { convertDatabaseProductToProduct } from '@/utils/productUtils';
import DigitalDenProductCard from './DigitalDenProductCard';
import { useSearchParams } from 'react-router-dom';

const SimpleProductGrid = () => {
  const { products: dbProducts, loading, error } = useDatabaseProducts();
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('search') || '';
  
  const products = React.useMemo(() => 
    dbProducts.map(convertDatabaseProductToProduct), 
    [dbProducts]
  );

  const filteredProducts = React.useMemo(() => {
    if (!searchQuery) return products;
    
    const query = searchQuery.toLowerCase();
    return products.filter(product => 
      product.name.toLowerCase().includes(query) ||
      product.brand.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query)
    );
  }, [products, searchQuery]);

  if (loading) {
    return (
      <div className="py-4 px-4">
        <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="bg-card rounded-xl overflow-hidden shadow animate-pulse">
              <div className="aspect-square bg-muted"></div>
              <div className="p-3 space-y-2">
                <div className="h-3 bg-muted rounded w-3/4"></div>
                <div className="h-4 bg-muted rounded w-full"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-8 px-4">
        <div className="text-center">
          <p className="text-destructive">Error loading products</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-lg"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (filteredProducts.length === 0) {
    return (
      <div className="py-8 px-4 text-center">
        <div className="text-4xl mb-4">🔍</div>
        <h3 className="font-semibold mb-2">
          {searchQuery ? 'No Results Found' : 'No Products Available'}
        </h3>
        <p className="text-muted-foreground text-sm">
          {searchQuery ? `No products matching "${searchQuery}"` : 'Check back soon!'}
        </p>
      </div>
    );
  }

  return (
    <div className="py-4 pb-24 md:pb-8 px-4">
      {/* Search Results Header - Only show when searching */}
      {searchQuery && (
        <div className="mb-4">
          <p className="text-sm text-muted-foreground">
            {filteredProducts.length} results for "{searchQuery}"
          </p>
        </div>
      )}
      
      {/* Products Grid - Immediate display */}
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {filteredProducts.map((product) => (
          <DigitalDenProductCard 
            key={product.id}
            product={product}
          />
        ))}
      </div>
    </div>
  );
};

export default SimpleProductGrid;
