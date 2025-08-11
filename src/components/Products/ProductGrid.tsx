import React, { useState, useMemo } from 'react';
import { LazyImage } from '@/components/Performance/LazyImage';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, ShoppingCart, Heart, Eye, Package, CheckCircle } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { toast } from '@/hooks/use-toast';
import { useProducts } from '@/hooks/useProducts';
import { useSearchParams, Link } from 'react-router-dom';
import ProductFilters from './ProductFilters';
import ProductFiltersDrawer from './ProductFiltersDrawer';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const ProductGrid = () => {
  const { addItem } = useCart();
  const { products: allProducts, loading, error } = useProducts();
  const [searchParams] = useSearchParams();
  const [sortBy, setSortBy] = React.useState('featured');
  const [viewMode, setViewMode] = React.useState('grid');
  const [displayLimit, setDisplayLimit] = React.useState(12);
  const [filters, setFilters] = React.useState({
    priceRange: [0, 200000],
    selectedBrands: [],
    selectedCategories: [],
    rating: 0,
    inStock: false,
    onSale: false
  });
  
  // Get search query and category from URL parameters
  const searchQuery = searchParams.get('search') || '';
  const categoryParam = searchParams.get('category') || '';
  const subcategoryParam = searchParams.get('subcategory') || '';

  // Update filters when URL parameters change
  React.useEffect(() => {
    if (categoryParam) {
      setFilters(prev => ({
        ...prev,
        selectedCategories: [categoryParam]
      }));
    }
  }, [categoryParam]);

  const handleAddToCart = (product: any) => {
    addItem(product);
    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart.`,
    });
  };

  const filteredAndSortedProducts = React.useMemo(() => {
    let products = [...allProducts];
    
    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      products = products.filter(product => 
        product.name.toLowerCase().includes(query) ||
        product.brand.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query)
      );
    }
    
    // Apply category filter from URL or filters
    const activeCategories = categoryParam ? [categoryParam] : filters.selectedCategories;
    if (activeCategories.length > 0) {
      products = products.filter(product => 
        activeCategories.includes(product.category)
      );
    }
    
    // Apply subcategory filter from URL
    if (subcategoryParam) {
      products = products.filter(product => 
        product.name.toLowerCase().includes(subcategoryParam.toLowerCase()) ||
        product.brand.toLowerCase().includes(subcategoryParam.toLowerCase())
      );
    }
    
    // Apply other filters
    if (filters.priceRange) {
      products = products.filter(product => 
        product.price >= filters.priceRange[0] && product.price <= filters.priceRange[1]
      );
    }
    
    if (filters.selectedBrands.length > 0) {
      products = products.filter(product => 
        filters.selectedBrands.includes(product.brand)
      );
    }
    
    if (filters.rating > 0) {
      products = products.filter(product => product.rating >= filters.rating);
    }
    
    if (filters.inStock) {
      products = products.filter(product => product.inStock);
    }
    
    if (filters.onSale) {
      products = products.filter(product => product.originalPrice && product.originalPrice > product.price);
    }
    
    // Apply sorting
    switch (sortBy) {
      case 'price-low':
        return products.sort((a, b) => a.price - b.price);
      case 'price-high':
        return products.sort((a, b) => b.price - a.price);
      case 'rating':
        return products.sort((a, b) => b.rating - a.rating);
      case 'newest':
        return products.filter(p => p.isNew).concat(products.filter(p => !p.isNew));
      default:
        return products;
    }
  }, [sortBy, allProducts, filters, searchQuery, categoryParam, subcategoryParam]);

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
    <div className="py-16">
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Desktop Filters Sidebar */}
          <div className="hidden lg:block lg:w-1/4">
            <ProductFilters onFiltersChange={setFilters} />
          </div>

          {/* Products Section */}
          <div className="lg:w-3/4 w-full">
            {/* Header with Mobile Filters */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
              <div className="flex-1">
                <h2 className="text-3xl font-bold mb-2">
                  {categoryParam ? `${categoryParam} Products` : 'All Products'}
                </h2>
                <p className="text-muted-foreground">
                  Showing {filteredAndSortedProducts.length} products
                  {searchQuery && ` for "${searchQuery}"`}
                  {categoryParam && ` in ${categoryParam}`}
                </p>
              </div>
              
              <div className="flex items-center gap-3 w-full sm:w-auto">
                {/* Mobile Filter Button */}
                <div className="lg:hidden">
                  <ProductFiltersDrawer onFiltersChange={setFilters} filters={filters} />
                </div>
                
                {/* Sort Dropdown */}
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-full sm:w-[200px]">
                    <SelectValue placeholder="Sort by..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="featured">Featured</SelectItem>
                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                    <SelectItem value="rating">Highest Rated</SelectItem>
                    <SelectItem value="newest">Newest First</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredAndSortedProducts.slice(0, displayLimit).map((product) => (
                <Card key={product.id} className="group hover:shadow-lg transition-all duration-300 card-hover">
                  <CardContent className="p-0">
                    <div className="relative">
                        <LazyImage
                          src={product.image}
                          alt={product.name}
                          className="w-full h-48 object-cover rounded-t-lg"
                        />
                      
                      {/* Badges */}
                      <div className="absolute top-3 left-3 flex flex-col gap-2">
                        {product.isNew && (
                          <Badge className="bg-green-600">New</Badge>
                        )}
                        {product.originalPrice && (
                          <Badge variant="destructive">
                            {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                          </Badge>
                        )}
                      </div>

                      {/* Quick Actions */}
                      <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button size="icon" variant="secondary" className="h-8 w-8">
                          <Heart className="h-4 w-4" />
                        </Button>
                        <Link to={`/product/${product.id}`}>
                          <Button size="icon" variant="secondary" className="h-8 w-8">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link>
                      </div>

                      {/* Stock Status */}
                      <div className="absolute bottom-3 left-3">
                        {product.inStock ? (
                          <Badge variant="secondary" className="bg-green-100 text-green-800">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            In Stock
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="bg-red-100 text-red-800">
                            <Package className="h-3 w-3 mr-1" />
                            Out of Stock
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="p-4 space-y-3">
                      {/* Fulfilled By */}
                      <div className="flex items-center justify-between">
                        <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                          Fulfilled by Digital Den
                        </Badge>
                        {product.freeShipping && (
                          <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                            Free Shipping
                          </Badge>
                        )}
                      </div>

                      {/* Product Info */}
                      <div>
                        <p className="text-sm text-muted-foreground">{product.brand}</p>
                        <Link to={`/product/${product.id}`}>
                          <h3 className="font-semibold line-clamp-2 hover:text-primary cursor-pointer">
                            {product.name}
                          </h3>
                        </Link>
                      </div>

                      {/* Rating */}
                      <div className="flex items-center gap-2">
                        <div className="flex items-center">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${
                                i < Math.floor(product.rating)
                                  ? 'fill-yellow-400 text-yellow-400'
                                  : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {product.rating} ({product.reviews})
                        </span>
                      </div>

                      {/* Price */}
                      <div className="flex items-center gap-2">
                        <p className="text-xl font-bold text-primary">
                          KSh {product.price.toLocaleString()}
                        </p>
                        {product.originalPrice && (
                          <p className="text-sm text-muted-foreground line-through">
                            KSh {product.originalPrice.toLocaleString()}
                          </p>
                        )}
                      </div>

                      {/* Delivery Info */}
                      {product.inStock && (
                        <div className="text-sm text-green-600 font-medium">
                          Delivered by {new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { 
                            weekday: 'short', 
                            month: 'short', 
                            day: 'numeric' 
                          })}
                        </div>
                      )}

                      {/* Add to Cart */}
                      <Button
                        className="w-full"
                        onClick={() => handleAddToCart(product)}
                        disabled={!product.inStock}
                      >
                        <ShoppingCart className="h-4 w-4 mr-2" />
                        {product.inStock ? 'Add to Cart' : 'Out of Stock'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Load More */}
            {displayLimit < filteredAndSortedProducts.length && (
              <div className="text-center mt-12">
                <Button 
                  variant="outline" 
                  size="lg"
                  onClick={() => setDisplayLimit(prev => prev + 12)}
                >
                  Load More Products ({filteredAndSortedProducts.length - displayLimit} remaining)
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductGrid;