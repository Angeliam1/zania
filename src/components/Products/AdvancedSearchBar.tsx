import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, X, Clock, TrendingUp, SlidersHorizontal, Star } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useNavigate } from 'react-router-dom';
import { useDebounce } from '@/hooks/useDebounce';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { convertDatabaseProductToProduct } from '@/utils/productUtils';

const AdvancedSearchBar = () => {
  const navigate = useNavigate();
  const { products: dbProducts } = useDatabaseProducts();
  const products = useMemo(() => dbProducts.map(convertDatabaseProductToProduct), [dbProducts]);

  const [searchQuery, setSearchQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [priceRange, setPriceRange] = useState([0, 200000]);
  const [minRating, setMinRating] = useState(0);
  const [selectedBrand, setSelectedBrand] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const debouncedQuery = useDebounce(searchQuery, 200);

  useEffect(() => {
    const saved = localStorage.getItem('recentSearches');
    if (saved) setRecentSearches(JSON.parse(saved));
  }, []);

  const brands = useMemo(() => [...new Set(products.map(p => p.brand).filter(Boolean))].sort(), [products]);
  const categories = useMemo(() => [...new Set(products.map(p => p.category).filter(Boolean))].sort(), [products]);

  const hasActiveFilters = priceRange[0] > 0 || priceRange[1] < 200000 || minRating > 0 || selectedBrand || selectedCategory;

  const suggestions = useMemo(() => {
    if (debouncedQuery.length < 1 && !hasActiveFilters) return { products: [], brands: [], categories: [] };

    const query = debouncedQuery.toLowerCase();
    let filtered = products;

    // Text search
    if (query) {
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(query) ||
        p.brand?.toLowerCase().includes(query) ||
        p.category?.toLowerCase().includes(query) ||
        p.description?.toLowerCase().includes(query)
      );
    }

    // Price filter
    filtered = filtered.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);

    // Rating filter
    if (minRating > 0) {
      filtered = filtered.filter(p => (p.rating || 0) >= minRating);
    }

    // Brand filter
    if (selectedBrand) {
      filtered = filtered.filter(p => p.brand === selectedBrand);
    }

    // Category filter
    if (selectedCategory) {
      filtered = filtered.filter(p => p.category === selectedCategory);
    }

    const productResults = filtered.slice(0, 6);

    const matchedBrands = query
      ? [...new Set(products.map(p => p.brand))].filter(b => b?.toLowerCase().includes(query)).slice(0, 3)
      : [];

    const matchedCategories = query
      ? [...new Set(products.map(p => p.category))].filter(c => c?.toLowerCase().includes(query)).slice(0, 3)
      : [];

    return { products: productResults, brands: matchedBrands, categories: matchedCategories };
  }, [debouncedQuery, products, priceRange, minRating, selectedBrand, selectedCategory, hasActiveFilters]);

  const trendingSearches = ['iPhone 15', 'MacBook Pro', 'Samsung Galaxy', 'Sony Headphones', 'Gaming Laptop', 'Wireless Earbuds'];

  const saveToRecentSearches = (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    const updated = [trimmed, ...recentSearches.filter(s => s !== trimmed)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));
  };

  const handleSearch = (query: string) => {
    const trimmed = query.trim();
    if (!trimmed && !hasActiveFilters) return;
    setIsOpen(false);
    if (trimmed) saveToRecentSearches(trimmed);

    const params = new URLSearchParams();
    if (trimmed) params.set('search', trimmed);
    if (priceRange[0] > 0) params.set('minPrice', String(priceRange[0]));
    if (priceRange[1] < 200000) params.set('maxPrice', String(priceRange[1]));
    if (minRating > 0) params.set('rating', String(minRating));
    if (selectedBrand) params.set('brand', selectedBrand);
    if (selectedCategory) params.set('category', selectedCategory);

    navigate(`/products?${params.toString()}`);
  };

  const handleProductClick = (product: any) => {
    setIsOpen(false);
    navigate(`/product/${product.id}`);
  };

  const clearFilters = () => {
    setPriceRange([0, 200000]);
    setMinRating(0);
    setSelectedBrand('');
    setSelectedCategory('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;
    const allItems = suggestions.products;
    if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIndex(prev => (prev + 1) % Math.max(allItems.length, 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIndex(prev => prev <= 0 ? allItems.length - 1 : prev - 1); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0 && allItems[activeIndex]) handleProductClick(allItems[activeIndex]);
      else handleSearch(searchQuery);
    } else if (e.key === 'Escape') { setIsOpen(false); setActiveIndex(-1); }
  };

  return (
    <div className="relative w-full">
      <div className="relative flex gap-1">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            ref={inputRef}
            type="text"
            placeholder="Search products, brands, categories..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setIsOpen(true); setActiveIndex(-1); }}
            onFocus={() => setIsOpen(true)}
            onKeyDown={handleKeyDown}
            className="pl-10 pr-10 h-11 text-sm bg-muted/50 border-0 rounded-xl focus:bg-background focus:ring-2 focus:ring-primary/20"
          />
          {searchQuery && (
            <Button variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6"
              onClick={() => { setSearchQuery(''); setIsOpen(false); setActiveIndex(-1); }}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Filter popover */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="icon" className="h-11 w-11 rounded-xl flex-shrink-0 relative">
              <SlidersHorizontal className="h-4 w-4" />
              {hasActiveFilters && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-primary rounded-full" />
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-4 space-y-4" align="end">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-sm">Filters</h4>
              {hasActiveFilters && (
                <Button variant="ghost" size="sm" className="text-xs h-7" onClick={clearFilters}>Clear all</Button>
              )}
            </div>

            {/* Price Range */}
            <div>
              <label className="text-xs font-medium text-muted-foreground">Price Range (KSh)</label>
              <Slider value={priceRange} onValueChange={setPriceRange} max={200000} step={1000} className="mt-2" />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>KSh {priceRange[0].toLocaleString()}</span>
                <span>KSh {priceRange[1].toLocaleString()}</span>
              </div>
            </div>

            {/* Min Rating */}
            <div>
              <label className="text-xs font-medium text-muted-foreground">Minimum Rating</label>
              <div className="flex gap-1 mt-2">
                {[0, 1, 2, 3, 4].map(r => (
                  <button key={r} onClick={() => setMinRating(minRating === r + 1 ? 0 : r + 1)}
                    className={`flex items-center gap-0.5 px-2 py-1 rounded-lg text-xs border transition-colors ${
                      minRating >= r + 1 ? 'bg-primary/10 border-primary text-primary' : 'border-border'
                    }`}>
                    <Star className={`h-3 w-3 ${minRating >= r + 1 ? 'fill-primary text-primary' : ''}`} />
                    {r + 1}+
                  </button>
                ))}
              </div>
            </div>

            {/* Brand */}
            <div>
              <label className="text-xs font-medium text-muted-foreground">Brand</label>
              <div className="flex flex-wrap gap-1 mt-2 max-h-24 overflow-y-auto">
                {brands.slice(0, 12).map(b => (
                  <button key={b} onClick={() => setSelectedBrand(selectedBrand === b ? '' : b)}
                    className={`px-2 py-1 rounded-full text-xs border transition-colors ${
                      selectedBrand === b ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'
                    }`}>{b}</button>
                ))}
              </div>
            </div>

            {/* Category */}
            <div>
              <label className="text-xs font-medium text-muted-foreground">Category</label>
              <div className="flex flex-wrap gap-1 mt-2 max-h-24 overflow-y-auto">
                {categories.slice(0, 10).map(c => (
                  <button key={c} onClick={() => setSelectedCategory(selectedCategory === c ? '' : c)}
                    className={`px-2 py-1 rounded-full text-xs border transition-colors ${
                      selectedCategory === c ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'
                    }`}>{c}</button>
                ))}
              </div>
            </div>

            <Button className="w-full h-9 rounded-lg text-sm" onClick={() => handleSearch(searchQuery)}>
              Apply Filters
            </Button>
          </PopoverContent>
        </Popover>
      </div>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setIsOpen(false)} />
          <Card className="absolute top-full mt-1 w-full z-40 max-h-[500px] overflow-y-auto shadow-xl border">
            {debouncedQuery.length > 0 || hasActiveFilters ? (
              <div className="p-3 space-y-4">
                {hasActiveFilters && (
                  <div className="flex flex-wrap gap-1">
                    {priceRange[0] > 0 && <Badge variant="secondary" className="text-xs">Min: KSh {priceRange[0].toLocaleString()}</Badge>}
                    {priceRange[1] < 200000 && <Badge variant="secondary" className="text-xs">Max: KSh {priceRange[1].toLocaleString()}</Badge>}
                    {minRating > 0 && <Badge variant="secondary" className="text-xs">{minRating}★+</Badge>}
                    {selectedBrand && <Badge variant="secondary" className="text-xs">{selectedBrand}</Badge>}
                    {selectedCategory && <Badge variant="secondary" className="text-xs">{selectedCategory}</Badge>}
                  </div>
                )}

                {suggestions.products.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground mb-2 px-1 flex items-center">
                      <Search className="w-3 h-3 mr-1" /> Products ({suggestions.products.length})
                    </h4>
                    {suggestions.products.map((product, index) => (
                      <button key={product.id}
                        className={`w-full text-left p-2 rounded-md transition-colors ${activeIndex === index ? 'bg-accent' : 'hover:bg-accent/50'}`}
                        onClick={() => handleProductClick(product)}>
                        <div className="flex items-center gap-3">
                          <img src={product.image || '/placeholder.svg'} alt={product.name}
                            className="w-10 h-10 object-cover rounded" onError={(e) => { e.currentTarget.src = '/placeholder.svg'; }} />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{product.name}</p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <span>{product.brand}</span>
                              <span>•</span>
                              <span>{product.category}</span>
                              {(product.rating || 0) > 0 && (
                                <span className="flex items-center gap-0.5">
                                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                  {product.rating}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-semibold text-primary">KSh {product.price.toLocaleString()}</p>
                            {product.originalPrice && (
                              <p className="text-xs text-muted-foreground line-through">KSh {product.originalPrice.toLocaleString()}</p>
                            )}
                          </div>
                        </div>
                      </button>
                    ))}
                    <Button variant="ghost" className="w-full mt-2 text-xs text-primary" onClick={() => handleSearch(searchQuery)}>
                      View all results →
                    </Button>
                  </div>
                )}

                {suggestions.brands.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground mb-2 px-1">Brands</h4>
                    {suggestions.brands.map(brand => (
                      <button key={brand} className="w-full text-left p-2 hover:bg-accent rounded-md text-sm"
                        onClick={() => handleSearch(brand)}>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">Brand</Badge>
                          {brand}
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {suggestions.categories.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground mb-2 px-1">Categories</h4>
                    {suggestions.categories.map(cat => (
                      <button key={cat} className="w-full text-left p-2 hover:bg-accent rounded-md text-sm"
                        onClick={() => handleSearch(cat)}>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">Category</Badge>
                          {cat}
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {suggestions.products.length === 0 && suggestions.brands.length === 0 && suggestions.categories.length === 0 && (
                  <div className="p-4 text-center text-muted-foreground">
                    <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No results found</p>
                    <p className="text-xs mt-1">Try different keywords or adjust filters</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-3 space-y-4">
                {recentSearches.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground mb-2 px-1 flex items-center">
                      <Clock className="w-3 h-3 mr-1" /> Recent
                    </h4>
                    {recentSearches.map((search, i) => (
                      <button key={i} className="w-full text-left p-2 hover:bg-accent rounded-md text-sm flex items-center justify-between group"
                        onClick={() => handleSearch(search)}>
                        <span>{search}</span>
                        <X className="w-4 h-4 opacity-0 group-hover:opacity-100" onClick={(e) => {
                          e.stopPropagation();
                          const updated = recentSearches.filter((_, idx) => idx !== i);
                          setRecentSearches(updated);
                          localStorage.setItem('recentSearches', JSON.stringify(updated));
                        }} />
                      </button>
                    ))}
                  </div>
                )}
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground mb-2 px-1 flex items-center">
                    <TrendingUp className="w-3 h-3 mr-1" /> Trending
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {trendingSearches.map(s => (
                      <button key={s} className="px-3 py-1 text-xs bg-secondary hover:bg-secondary/80 rounded-full transition-colors"
                        onClick={() => handleSearch(s)}>{s}</button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
};

export default AdvancedSearchBar;
