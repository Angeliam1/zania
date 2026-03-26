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
import EmptyState from '@/components/Marketplace/EmptyState';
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
  const [gridCols, setGridCols] = React.useState(2);
  const [displayLimit, setDisplayLimit] = React.useState(12);
  const [filters, setFilters] = React.useState({
    priceRange: [0, 200000],
    selectedBrands: [],
    selectedCategories: [],
    selectedAttributes: {} as Record<string, string[]>,
    rating: 0,
    inStock: false,
    onSale: false
  });
  
  const searchQuery = searchParams.get('search') || '';
  const categoryParam = searchParams.get('category') || '';
  const subcategoryParam = searchParams.get('subcategory') || '';
  
  const decodedCategoryName = categoryName ? 
    decodeURIComponent(categoryName).replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : '';

  React.useEffect(() => {
    if (decodedCategoryName) {
      setFilters(prev => ({ ...prev, selectedCategories: [decodedCategoryName] }));
    } else if (categoryParam) {
      setFilters(prev => ({ ...prev, selectedCategories: [categoryParam] }));
    }
  }, [decodedCategoryName, categoryParam]);

  const handleAddToCart = (product: any) => {
    addItem(product);
    toast({ title: "Added to cart", description: `${product.name} has been added to your cart.` });
  };

  const filteredAndSortedProducts = React.useMemo(() => {
    let products = [...allProducts];
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      products = products.filter(product => 
        product.name.toLowerCase().includes(query) ||
        product.brand.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query)
      );
    }
    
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
    
    if (subcategoryParam) {
      products = products.filter(product => 
        product.name.toLowerCase().includes(subcategoryParam.toLowerCase()) ||
        product.brand.toLowerCase().includes(subcategoryParam.toLowerCase())
      );
    }
    
    if (filters.priceRange) {
      products = products.filter(product => 
        product.price >= filters.priceRange[0] && product.price <= filters.priceRange[1]
      );
    }
    
    if (filters.selectedBrands.length > 0) {
      products = products.filter(product => filters.selectedBrands.includes(product.brand));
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

    if (filters.selectedAttributes && Object.keys(filters.selectedAttributes).length > 0) {
      products = products.filter(product => {
        if (!product.variants || product.variants.length === 0) return false;
        return Object.entries(filters.selectedAttributes).every(([attrKey, values]) => {
          if (!values || values.length === 0) return true;
          return product.variants!.some(v => values.includes(v.attributes[attrKey]));
        });
      });
    }
    
    switch (sortBy) {
      case 'price-low': return products.sort((a, b) => a.price - b.price);
      case 'price-high': return products.sort((a, b) => b.price - a.price);
      case 'rating': return products.sort((a, b) => b.rating - a.rating);
      case 'newest': return products.filter(p => p.isNew).concat(products.filter(p => !p.isNew));
      default: return products;
    }
  }, [sortBy, allProducts, filters, searchQuery, categoryParam, decodedCategoryName, subcategoryParam]);

  if (loading) {
    return (
      <div className="py-16">
        <EmptyState variant="loading" title="Loading products..." message="Please wait while we fetch the latest products." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-16">
        <EmptyState variant="error" title="Failed to load products" message={error} onRetry={() => window.location.reload()} />
      </div>
    );
  }

  return (
    <div className="py-4 pb-24 md:pb-8 bg-background min-h-screen">
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="hidden lg:block lg:w-1/4">
            <div className="sticky top-24">
              <ProductFilters onFiltersChange={setFilters} />
            </div>
          </div>

          <div className="lg:w-3/4 w-full">
            <div className="bg-card border border-border rounded-lg p-4 mb-6 shadow-sm">
              <div className="flex flex-row justify-between items-center gap-3">
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="lg:hidden">
                    <ProductFiltersDrawer onFiltersChange={setFilters} filters={filters} />
                  </div>
                  
                  <div className="flex border border-border rounded-lg overflow-hidden">
                    <Button variant={viewMode === 'grid' ? 'default' : 'ghost'} size="sm" onClick={() => setViewMode('grid')} className="rounded-none">
                      <Grid3X3 className="w-4 h-4" />
                    </Button>
                    <Button variant={viewMode === 'list' ? 'default' : 'ghost'} size="sm" onClick={() => setViewMode('list')} className="rounded-none">
                      <List className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  {viewMode === 'grid' && (
                    <div className="flex md:hidden border border-border rounded-lg overflow-hidden">
                      <Button variant={gridCols === 2 ? 'default' : 'ghost'} size="sm" onClick={() => setGridCols(2)} className="rounded-none px-2">
                        <Grid2X2 className="w-4 h-4" />
                      </Button>
                      <Button variant={gridCols === 3 ? 'default' : 'ghost'} size="sm" onClick={() => setGridCols(3)} className="rounded-none px-2">
                        <Grid className="w-4 h-4" />
                      </Button>
                      <Button variant={gridCols === 4 ? 'default' : 'ghost'} size="sm" onClick={() => setGridCols(4)} className="rounded-none px-2">
                        <Grid3X3 className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                  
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
            </div>

            {filteredAndSortedProducts.length === 0 ? (
              <div className="bg-card border border-border rounded-lg">
                <EmptyState
                  variant="no-results"
                  title="No products found"
                  message="Try adjusting your filters or search terms to find what you're looking for."
                />
              </div>
            ) : (
              <>
                <div className={viewMode === 'grid' 
                  ? `grid gap-4 md:gap-6 md:grid-cols-2 xl:grid-cols-3 ${gridCols === 2 ? 'grid-cols-2' : gridCols === 3 ? 'grid-cols-3' : 'grid-cols-4'}`
                  : "grid grid-cols-1 gap-4"
                }>
                  {filteredAndSortedProducts.slice(0, displayLimit).map((product) => (
                    <DigitalDenProductCard key={product.id} product={product} />
                  ))}
                </div>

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
