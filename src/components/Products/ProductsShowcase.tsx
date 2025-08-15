import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Grid3X3, List, Filter, Search } from 'lucide-react';
import { Product } from '@/types';
import CleanProductCard from './CleanProductCard';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { convertDatabaseProductToProduct } from '@/utils/productUtils';

type ViewMode = 'grid' | 'list';
type SortOption = 'name' | 'price-low' | 'price-high' | 'rating' | 'newest';

interface ProductsShowcaseProps {
  title?: string;
  subtitle?: string;
  showFilters?: boolean;
  showSearch?: boolean;
  featuredOnly?: boolean;
  categoryFilter?: string;
  maxItems?: number;
}

const ProductsShowcase: React.FC<ProductsShowcaseProps> = ({
  title = "Our Products",
  subtitle = "Discover our wide range of quality products",
  showFilters = true,
  showSearch = true,
  featuredOnly = false,
  categoryFilter,
  maxItems
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 500000]);
  const [showFiltersPanel, setShowFiltersPanel] = useState(false);

  // Get products from database
  const { products: rawDbProducts, loading, error } = useDatabaseProducts();
  const dbProducts = React.useMemo(() => 
    rawDbProducts.map(convertDatabaseProductToProduct), 
    [rawDbProducts]
  );

  // Get unique categories
  const categories = useMemo(() => {
    const cats = [...new Set(dbProducts.map(p => p.category))];
    return cats.sort();
  }, [dbProducts]);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let filtered = [...dbProducts];

    // Apply feature filter
    if (featuredOnly) {
      filtered = filtered.filter(p => p.isFeatured || p.featured);
    }

    // Apply category filter from props
    if (categoryFilter) {
      filtered = filtered.filter(p => p.category === categoryFilter);
    }

    // Apply selected category filter
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(p => p.category === selectedCategory);
    }

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply price range filter
    filtered = filtered.filter(p => 
      p.price >= priceRange[0] && p.price <= priceRange[1]
    );

    // Apply sorting
    switch (sortBy) {
      case 'name':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'price-low':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        filtered.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
        break;
      default:
        break;
    }

    // Apply max items limit
    if (maxItems) {
      filtered = filtered.slice(0, maxItems);
    }

    return filtered;
  }, [dbProducts, selectedCategory, searchTerm, priceRange, sortBy, featuredOnly, categoryFilter, maxItems]);

  // Loading state
  if (loading) {
    return (
      <div className="space-y-8">
        <div className="text-center space-y-4">
          <h2 className="text-3xl font-bold text-foreground">{title}</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{subtitle}</p>
        </div>
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4">Loading products...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="space-y-8">
        <div className="text-center space-y-4">
          <h2 className="text-3xl font-bold text-foreground">{title}</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{subtitle}</p>
        </div>
        <div className="text-center py-12">
          <p className="text-red-600">Error loading products: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold text-foreground">{title}</h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{subtitle}</p>
      </div>

      {/* Search and Controls */}
      {(showSearch || showFilters) && (
        <Card className="card-clean">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
              {/* Search */}
              {showSearch && (
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 focus-ring"
                  />
                </div>
              )}

              {/* Controls */}
              <div className="flex items-center gap-4">
                {/* Filter Toggle */}
                {showFilters && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowFiltersPanel(!showFiltersPanel)}
                    className="focus-ring"
                  >
                    <Filter className="w-4 h-4 mr-2" />
                    Filters
                  </Button>
                )}

                {/* Sort */}
                <Select value={sortBy} onValueChange={(value: SortOption) => setSortBy(value)}>
                  <SelectTrigger className="w-48 focus-ring">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest First</SelectItem>
                    <SelectItem value="name">Name A-Z</SelectItem>
                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                    <SelectItem value="rating">Highest Rated</SelectItem>
                  </SelectContent>
                </Select>

                {/* View Mode */}
                <div className="flex border rounded-lg overflow-hidden">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                    className="rounded-none focus-ring"
                  >
                    <Grid3X3 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('list')}
                    className="rounded-none focus-ring"
                  >
                    <List className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Filters Panel */}
            {showFilters && showFiltersPanel && (
              <>
                <Separator className="my-6" />
                <div className="grid md:grid-cols-3 gap-6">
                  {/* Category Filter */}
                  <div className="space-y-3">
                    <h4 className="font-medium text-foreground">Category</h4>
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger className="focus-ring">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        {categories.map((category: string) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Price Range */}
                  <div className="space-y-3">
                    <h4 className="font-medium text-foreground">Price Range</h4>
                    <div className="space-y-2">
                      <Slider
                        value={priceRange}
                        onValueChange={(value) => setPriceRange(value as [number, number])}
                        max={500000}
                        min={0}
                        step={5000}
                        className="focus-ring"
                      />
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>KSh {priceRange[0].toLocaleString()}</span>
                        <span>KSh {priceRange[1].toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Results Count */}
                  <div className="space-y-3">
                    <h4 className="font-medium text-foreground">Results</h4>
                    <Badge variant="secondary" className="text-sm">
                      {filteredProducts.length} products found
                    </Badge>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Products Grid */}
      {filteredProducts.length > 0 ? (
        <div className={
          viewMode === 'grid' 
            ? 'product-grid' 
            : 'space-y-4'
        }>
          {filteredProducts.map((product) => (
            <CleanProductCard
              key={product.id}
              product={product}
              className={viewMode === 'list' ? 'md:flex md:items-center' : ''}
            />
          ))}
        </div>
      ) : (
        <Card className="card-clean">
          <CardContent className="p-12 text-center">
            <div className="text-6xl mb-4 opacity-20">🔍</div>
            <h3 className="text-xl font-semibold mb-2">No products found</h3>
            <p className="text-muted-foreground">
              Try adjusting your search or filter criteria
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ProductsShowcase;