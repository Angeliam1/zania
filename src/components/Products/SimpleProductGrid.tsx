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

  // Remove debug logging for production
  React.useEffect(() => {
    console.log('Products loaded:', {
      total: filteredProducts.length,
      query: searchQuery || 'none'
    });
  }, [filteredProducts.length, searchQuery]);

  if (loading) {
    return (
      <div className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-6 animate-fade-in">
            <div className="w-16 h-16 mx-auto bg-gradient-to-r from-primary to-primary/50 rounded-full flex items-center justify-center animate-pulse">
              <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-semibold">Loading Amazing Products...</h3>
              <p className="text-muted-foreground">We're fetching the best deals for you</p>
            </div>
            
            {/* Beautiful Loading Skeleton */}
            <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 mt-12">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-card rounded-2xl overflow-hidden shadow-lg animate-pulse">
                  <div className="aspect-square bg-gradient-to-br from-muted to-muted/50"></div>
                  <div className="p-6 space-y-4">
                    <div className="h-4 bg-muted rounded-lg w-3/4"></div>
                    <div className="h-6 bg-muted rounded-lg w-full"></div>
                    <div className="h-4 bg-muted rounded-lg w-1/2"></div>
                    <div className="h-10 bg-muted rounded-xl w-full"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-md mx-auto space-y-6 animate-fade-in">
            <div className="w-20 h-20 mx-auto bg-gradient-to-br from-red-500/10 to-red-600/10 rounded-full flex items-center justify-center border border-red-500/20">
              <div className="text-4xl">⚠️</div>
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-semibold text-foreground">Oops! Something went wrong</h3>
              <p className="text-red-600 font-medium">Error loading products: {error}</p>
              <p className="text-muted-foreground">Please try refreshing the page or contact support if the issue persists.</p>
            </div>
            <button 
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-colors font-medium shadow-lg hover:shadow-xl"
            >
              🔄 Retry Loading
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-4 pb-24 md:pb-8 bg-gradient-to-br from-background via-background to-muted/20 min-h-screen">
      <div className="container mx-auto px-4">
        {/* Enhanced Header with Animations */}
        <div className="mb-12 text-center space-y-6 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium mb-4">
            <span className="w-2 h-2 bg-primary rounded-full animate-pulse"></span>
            {searchQuery ? `Search Results for "${searchQuery}"` : 'Digital Den Store'}
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent leading-tight">
            {searchQuery ? `Found ${filteredProducts.length} Products` : 'The Home of Electronics'}
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Discover cutting-edge technology, authentic products, and exceptional quality. 
            From smartphones to smart homes, we've got everything you need.
          </p>
          
          <div className="flex items-center justify-center gap-6 pt-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="font-medium">{filteredProducts.length} Products Available</span>
            </div>
            <div className="w-px h-4 bg-border"></div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="font-medium">Free Delivery</span>
            </div>
            <div className="w-px h-4 bg-border"></div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span className="font-medium">Authentic Products</span>
            </div>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="text-center py-16 bg-gradient-to-br from-muted/30 via-muted/10 to-transparent rounded-3xl border border-muted/20">
            <div className="max-w-md mx-auto space-y-6">
              <div className="text-8xl opacity-20 animate-pulse">🛍️</div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-foreground">
                  {searchQuery ? 'No Results Found' : 'Loading Amazing Products...'}
                </h3>
                <p className="text-muted-foreground text-lg">
                  {searchQuery ? 
                    `We couldn't find any products matching "${searchQuery}". Try browsing our categories or contact us for help.` :
                    'Our incredible product collection is being prepared for you!'
                  }
                </p>
              </div>
              
              {searchQuery ? (
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <button 
                    onClick={() => window.location.href = '/products'}
                    className="px-6 py-3 bg-primary/10 hover:bg-primary/20 border border-primary/30 rounded-xl transition-all duration-300 font-medium"
                  >
                    🏠 Browse All Products
                  </button>
                  <button className="px-6 py-3 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground rounded-xl transition-all duration-300 font-medium">
                    💬 Contact Support
                  </button>
                </div>
              ) : (
                <button 
                  onClick={() => window.location.reload()}
                  className="px-6 py-3 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground rounded-xl transition-all duration-300 font-medium"
                >
                  🔄 Refresh Page
                </button>
              )}
              
              <div className="mt-8 p-4 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-2xl border border-blue-500/20">
                <h4 className="font-bold text-blue-600 mb-2">✨ Need Help Finding Something?</h4>
                <p className="text-sm text-blue-600/80">
                  Our customer service team is ready to help you find exactly what you're looking for!
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Enhanced Products Grid with Stagger Animation */}
            <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {filteredProducts.map((product, index) => (
                <div 
                  key={product.id} 
                  className="animate-fade-in hover-scale"
                  style={{ 
                    animationDelay: `${index * 100}ms`,
                    animationFillMode: 'both'
                  }}
                >
                  <DigitalDenProductCard 
                    product={product}
                  />
                </div>
              ))}
            </div>

            {/* Enhanced Call to Action */}
            <div className="text-center py-16 animate-fade-in">
              <div className="max-w-2xl mx-auto">
                <h3 className="text-3xl font-bold mb-4 bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                  Discover More Amazing Products
                </h3>
                <p className="text-muted-foreground mb-8 text-lg">
                  Join thousands of satisfied customers who trust Digital Den for their tech needs
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button className="px-8 py-4 bg-gradient-to-r from-primary to-primary/90 text-primary-foreground rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300 font-medium">
                    Browse All Categories
                  </button>
                  <button className="px-8 py-4 border border-border rounded-xl hover:bg-muted/50 transition-colors font-medium">
                    Contact Support
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SimpleProductGrid;