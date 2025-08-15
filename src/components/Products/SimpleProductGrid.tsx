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

  console.log('SimpleProductGrid Debug:', {
    dbProductsCount: dbProducts.length,
    productsCount: products.length,
    filteredCount: filteredProducts.length,
    searchQuery,
    sampleProducts: products.slice(0, 2)
  });

  if (loading) {
    return (
      <div className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4">Loading products...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <p className="text-red-600">Error loading products: {error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-8 bg-background min-h-screen">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            {searchQuery ? `Search Results for "${searchQuery}"` : 'All Products'}
          </h1>
          <p className="text-muted-foreground text-lg">
            Showing {filteredProducts.length} products
          </p>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="text-center py-16 bg-card border border-border rounded-lg">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-foreground mb-2">No products found</h3>
            <p className="text-muted-foreground">
              {searchQuery 
                ? `No products found for "${searchQuery}". Try different keywords.`
                : 'No products available at the moment.'
              }
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:gap-6 grid-cols-2 md:grid-cols-2 xl:grid-cols-3">
            {filteredProducts.map((product) => (
              <DigitalDenProductCard 
                key={product.id} 
                product={product}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SimpleProductGrid;