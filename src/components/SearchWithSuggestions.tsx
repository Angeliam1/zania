import React, { useState, useRef, useEffect } from 'react';
import { Search, X, Clock, TrendingUp } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { useDebounce } from '@/hooks/useDebounce';

import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { convertDatabaseProductToProduct } from '@/utils/productUtils';

const SearchWithSuggestions = () => {
  const navigate = useNavigate();
  const { products: dbProducts } = useDatabaseProducts();
  const products = React.useMemo(() => 
    dbProducts.map(convertDatabaseProductToProduct), 
    [dbProducts]
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const debouncedQuery = useDebounce(searchQuery, 200);

  // Load recent searches from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('recentSearches');
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
  }, []);

  const suggestions = React.useMemo(() => {
    if (debouncedQuery.length < 1) return { products: [], brands: [], categories: [] };
    
    const query = debouncedQuery.toLowerCase();
    const productSuggestions = products
      .filter(product => 
        product.name.toLowerCase().includes(query) ||
        product.brand.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query)
      )
      .slice(0, 6);

    // Add brand and category suggestions
    const brands = [...new Set(products.map(p => p.brand))]
      .filter(brand => brand.toLowerCase().includes(query))
      .slice(0, 3);
    
    const categories = [...new Set(products.map(p => p.category))]
      .filter(cat => cat.toLowerCase().includes(query))
      .slice(0, 3);

    return { products: productSuggestions, brands, categories };
  }, [debouncedQuery, products]);

  const trendingSearches = ['iPhone 15', 'MacBook Pro', 'Samsung Galaxy', 'Sony Headphones', 'Gaming Laptop', 'Wireless Earbuds'];
  const quickCategories = ['Electronics', 'Laptops', 'Smartphones', 'Audio', 'Gaming', 'Accessories'];

  const saveToRecentSearches = (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    
    const updated = [trimmed, ...recentSearches.filter(s => s !== trimmed)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));
  };

  const handleSearch = (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    
    setSearchQuery(trimmed);
    setIsOpen(false);
    saveToRecentSearches(trimmed);
    navigate(`/products?search=${encodeURIComponent(trimmed)}`);
  };

  const handleProductClick = (product: any) => {
    setIsOpen(false);
    navigate(`/product/${product.id}`);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setIsOpen(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;
    
    const allSuggestions = [
      ...suggestions.products,
      ...suggestions.brands.map(b => ({ name: b, type: 'brand' })),
      ...suggestions.categories.map(c => ({ name: c, type: 'category' }))
    ];

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(prev => (prev + 1) % allSuggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(prev => prev === -1 ? allSuggestions.length - 1 : prev - 1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0 && allSuggestions[activeIndex]) {
        const selectedItem = allSuggestions[activeIndex];
        // If it's a product (has id), navigate to product page, otherwise search
        if ('id' in selectedItem && selectedItem.id) {
          handleProductClick(selectedItem);
        } else {
          handleSearch(selectedItem.name);
        }
      } else {
        handleSearch(searchQuery);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
    }
  };

  return (
    <div className="relative w-full" style={{ zIndex: 40 }}>
      {/* Clickable wrapper ensures entire bar activates input */}
      <div className="relative cursor-text" onClick={() => inputRef.current?.focus()}>
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none z-10" />
        <Input
          ref={inputRef}
          type="text"
          placeholder="Search products, brands, and categories…"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setIsOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          className="pl-10 pr-10 h-10 w-full text-sm bg-card text-foreground border border-border rounded-lg focus:ring-2 focus:ring-accent/30 placeholder:text-muted-foreground cursor-text"
          style={{ pointerEvents: 'auto' }}
        />
        {searchQuery && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6 z-10"
            onClick={clearSearch}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-30" 
            onClick={() => setIsOpen(false)}
          />
          <Card className="absolute top-full mt-1 w-full z-40 max-h-[500px] overflow-y-auto shadow-xl border">
            {debouncedQuery.length > 0 ? (
              <div className="p-3 space-y-4">
                {/* Product Suggestions */}
                {suggestions.products.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground mb-2 px-1 flex items-center">
                      <Search className="w-3 h-3 mr-1" />
                      Products
                    </h4>
                    {suggestions.products.map((product, index) => (
                      <button
                        key={product.id}
                        className={`w-full text-left p-2 rounded-md transition-colors ${
                          activeIndex === index ? 'bg-accent' : 'hover:bg-accent/50'
                        }`}
                        onClick={() => handleProductClick(product)}
                      >
                        <div className="flex items-center gap-3">
                          <img 
                            src={product.image || '/placeholder.svg'} 
                            alt={product.name}
                            className="w-10 h-10 object-cover rounded"
                            onError={(e) => {
                              e.currentTarget.src = '/placeholder.svg';
                            }}
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{product.name}</p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <span>{product.brand}</span>
                              <span>•</span>
                              <span>{product.category}</span>
                              {product.originalPrice && (
                                <Badge variant="destructive" className="text-xs px-1">
                                  {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                                </Badge>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-semibold text-primary">KSh {product.price.toLocaleString()}</p>
                            {product.originalPrice && (
                              <p className="text-xs text-muted-foreground line-through">
                                KSh {product.originalPrice.toLocaleString()}
                              </p>
                            )}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {/* Brand Suggestions */}
                {suggestions.brands.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground mb-2 px-1">
                      Brands
                    </h4>
                    {suggestions.brands.map((brand) => (
                      <button
                        key={brand}
                        className="w-full text-left p-2 hover:bg-accent rounded-md transition-colors text-sm"
                        onClick={() => handleSearch(brand)}
                      >
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">Brand</Badge>
                          {brand}
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {/* Category Suggestions */}
                {suggestions.categories.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground mb-2 px-1">
                      Categories
                    </h4>
                    {suggestions.categories.map((category) => (
                      <button
                        key={category}
                        className="w-full text-left p-2 hover:bg-accent rounded-md transition-colors text-sm"
                        onClick={() => handleSearch(category)}
                      >
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">Category</Badge>
                          {category}
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {/* No Results */}
                {suggestions.products.length === 0 && suggestions.brands.length === 0 && suggestions.categories.length === 0 && (
                  <div className="p-4 text-center text-muted-foreground">
                    <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No results found for "{debouncedQuery}"</p>
                    <p className="text-xs mt-1">Try different keywords or check spelling</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-3 space-y-4">
                {/* Recent Searches */}
                {recentSearches.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground mb-2 px-1 flex items-center">
                      <Clock className="w-3 h-3 mr-1" />
                      Recent Searches
                    </h4>
                    <div className="space-y-1">
                      {recentSearches.map((search, index) => (
                        <button
                          key={index}
                          className="w-full text-left p-2 hover:bg-accent rounded-md transition-colors text-sm flex items-center justify-between group"
                          onClick={() => handleSearch(search)}
                        >
                          <span>{search}</span>
                          <X 
                            className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={(e) => {
                              e.stopPropagation();
                              const updated = recentSearches.filter((_, i) => i !== index);
                              setRecentSearches(updated);
                              localStorage.setItem('recentSearches', JSON.stringify(updated));
                            }}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Trending Searches */}
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground mb-2 px-1 flex items-center">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    Trending Searches
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {trendingSearches.map((search) => (
                      <button
                        key={search}
                        className="px-3 py-1 text-xs bg-secondary hover:bg-secondary/80 rounded-full transition-colors"
                        onClick={() => handleSearch(search)}
                      >
                        {search}
                      </button>
                    ))}
                  </div>
                </div>
                
                {/* Quick Categories */}
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground mb-2 px-1">
                    Quick Categories
                  </h4>
                  <div className="grid grid-cols-2 gap-1">
                    {quickCategories.map((category) => (
                      <button
                        key={category}
                        className="w-full text-left p-2 hover:bg-accent rounded-md transition-colors text-sm"
                        onClick={() => handleSearch(category)}
                      >
                        {category}
                      </button>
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

export default SearchWithSuggestions;