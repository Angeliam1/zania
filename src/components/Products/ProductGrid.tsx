import React, { useState, useMemo } from 'react';
import { LazyImage } from '@/components/Performance/LazyImage';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, ShoppingCart, Heart, Eye, Package, CheckCircle, Grid3X3, List, Grid2X2, Grid } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { toast } from '@/hooks/use-toast';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { convertDatabaseProductToProduct } from '@/utils/productUtils';
import { useSearchParams, useParams, Link } from 'react-router-dom';
import ProductFilters from './ProductFilters';
import ProductFiltersDrawer from './ProductFiltersDrawer';
import DigitalDenProductCard from './DigitalDenProductCard';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const ProductGrid = () => {
  const { addItem } = useCart();
  const { products: dbProducts, loading, error } = useDatabaseProducts();
  const allProducts = React.useMemo(() => 
    dbProducts.map(convertDatabaseProductToProduct), 
    [dbProducts]
  );
  const [searchParams] = useSearchParams();
  const { categoryName } = useParams();
  const [sortBy, setSortBy] = React.useState('featured');
  const [viewMode, setViewMode] = React.useState('grid');
  const [gridCols, setGridCols] = React.useState(2); // Mobile grid columns: 2, 3, or 4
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
  
  // Convert URL category name back to readable format
  const decodedCategoryName = categoryName ? 
    decodeURIComponent(categoryName).replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : '';

  // Update filters when URL parameters change
  React.useEffect(() => {
    if (decodedCategoryName) {
      setFilters(prev => ({
        ...prev,
        selectedCategories: [decodedCategoryName]
      }));
    } else if (categoryParam) {
      setFilters(prev => ({
        ...prev,
        selectedCategories: [categoryParam]
      }));
    }
  }, [decodedCategoryName, categoryParam]);

  const handleAddToCart = (product: any) => {
    addItem(product);
    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart.`,
    });
  };

  const filteredAndSortedProducts = React.useMemo(() => {
    let products = [...allProducts];
    
    // Debug logging
    console.log('ProductGrid Debug:', {
      totalProducts: allProducts.length,
      searchQuery,
      categoryParam,
      decodedCategoryName,
      subcategoryParam,
      filters,
      filteredCount: products.length
    });
    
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
    const activeCategories = decodedCategoryName ? [decodedCategoryName] : 
                            categoryParam ? [categoryParam] : 
                            filters.selectedCategories;
    if (activeCategories.length > 0) {
      products = products.filter(product => 
        activeCategories.some(cat => 
          product.category.toLowerCase().includes(cat.toLowerCase()) ||
          cat.toLowerCase().includes(product.category.toLowerCase())
        )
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
  }, [sortBy, allProducts, filters, searchQuery, categoryParam, decodedCategoryName, subcategoryParam]);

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
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Desktop Filters Sidebar */}
          <div className="hidden lg:block lg:w-1/4">
            <div className="sticky top-24">
              <ProductFilters onFiltersChange={setFilters} />
            </div>
          </div>

          {/* Products Section */}
          <div className="lg:w-3/4 w-full">
            {/* Enhanced Header */}
            <div className="bg-card border border-border rounded-lg p-6 mb-8 shadow-sm">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex-1">
                  <h1 className="text-3xl font-bold text-foreground mb-2 font-heading">
                    {decodedCategoryName ? `${decodedCategoryName} Products` : 
                     categoryParam ? `${categoryParam} Products` : 'All Products'}
                  </h1>
                  <p className="text-muted-foreground text-lg">
                    Showing <span className="font-semibold text-primary">{filteredAndSortedProducts.length}</span> products
                    {searchQuery && <span> for "<span className="font-semibold">{searchQuery}</span>"</span>}
                    {(decodedCategoryName || categoryParam) && <span> in <span className="font-semibold">{decodedCategoryName || categoryParam}</span></span>}
                  </p>
                </div>
                
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  {/* Mobile Filter Button */}
                  <div className="lg:hidden">
                    <ProductFiltersDrawer onFiltersChange={setFilters} filters={filters} />
                  </div>
                  
                  {/* View Mode Toggle */}
                  <div className="flex border rounded-lg overflow-hidden">
                    <Button
                      variant={viewMode === 'grid' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setViewMode('grid')}
                      className="rounded-none"
                    >
                      <Grid3X3 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant={viewMode === 'list' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setViewMode('list')}
                      className="rounded-none"
                    >
                      <List className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  {/* Mobile Grid Column Selector - Only show on mobile when grid mode is active */}
                  {viewMode === 'grid' && (
                    <div className="flex md:hidden border rounded-lg overflow-hidden">
                      <Button
                        variant={gridCols === 2 ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setGridCols(2)}
                        className="rounded-none px-2"
                      >
                        <Grid2X2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant={gridCols === 3 ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setGridCols(3)}
                        className="rounded-none px-2"
                      >
                        <Grid className="w-4 h-4" />
                      </Button>
                      <Button
                        variant={gridCols === 4 ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setGridCols(4)}
                        className="rounded-none px-2"
                      >
                        <Grid3X3 className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                  
                  {/* Sort Dropdown */}
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-full sm:w-[200px] border-primary/20 focus:border-primary">
                      <SelectValue placeholder="Sort by..." />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      <SelectItem value="featured">Featured</SelectItem>
                      <SelectItem value="price-low">Price: Low to High</SelectItem>
                      <SelectItem value="price-high">Price: High to Low</SelectItem>
                      <SelectItem value="rating">Highest Rated</SelectItem>
                      <SelectItem value="newest">Newest First</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {filteredAndSortedProducts.length === 0 ? (
              <div className="text-center py-16 bg-card border border-border rounded-lg">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-semibold text-foreground mb-2">No products found</h3>
                <p className="text-muted-foreground">Try adjusting your filters or search terms</p>
              </div>
            ) : (
              <>
                {/* Enhanced Products Grid */}
                <div className={viewMode === 'grid' 
                  ? `grid gap-4 md:gap-6 grid-cols-${gridCols} md:grid-cols-2 xl:grid-cols-3`
                  : "grid grid-cols-1 gap-4"
                }>
                  {filteredAndSortedProducts.slice(0, displayLimit).map((product) => (
                    <DigitalDenProductCard 
                      key={product.id} 
                      product={product}
                    />
                  ))}
                </div>

                {/* Load More */}
                {displayLimit < filteredAndSortedProducts.length && (
                  <div className="text-center mt-12 p-8 bg-card border border-border rounded-lg">
                    <p className="text-muted-foreground mb-4">
                      Showing {displayLimit} of {filteredAndSortedProducts.length} products
                    </p>
                    <Button 
                      size="lg"
                      onClick={() => setDisplayLimit(prev => prev + 12)}
                      className="bg-primary hover:bg-primary/90 text-primary-foreground px-8"
                    >
                      Load More Products ({filteredAndSortedProducts.length - displayLimit} remaining)
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductGrid;