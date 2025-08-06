import React, { useState } from 'react';
import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { useDebounce } from '@/hooks/useDebounce';
import { allNaivasProducts } from '@/data/naivasProducts';

const SearchWithSuggestions = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const debouncedQuery = useDebounce(searchQuery, 300);

  const suggestions = React.useMemo(() => {
    if (debouncedQuery.length < 2) return [];
    
    const query = debouncedQuery.toLowerCase();
    return allNaivasProducts
      .filter(product => 
        product.name.toLowerCase().includes(query) ||
        product.brand.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        (product.subcategory && product.subcategory.toLowerCase().includes(query))
      )
      .slice(0, 8);
  }, [debouncedQuery]);

  const categories = ['Groceries', 'Fresh Produce', 'Dairy & Eggs', 'Electronics', 'Home Appliances', 'Personal Care', 'Household', 'Beverages'];
  const popularSearches = ['Milk', 'Bread', 'Eggs', 'iPhone', 'Samsung', 'Rice', 'Sugar', 'Cooking Oil'];

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setIsOpen(false);
    // Navigate to products page with search query
    navigate(`/products?search=${encodeURIComponent(query)}`);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setIsOpen(false);
  };

  return (
    <div className="relative w-full max-w-md">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search products, brands, categories..."
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          className="pl-10 pr-10"
        />
        {searchQuery && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6"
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
          <Card className="absolute top-full mt-2 w-full z-40 max-h-96 overflow-y-auto">
            {suggestions.length > 0 ? (
              <div className="p-2">
                <h4 className="text-sm font-semibold text-muted-foreground mb-2 px-2">
                  Products
                </h4>
                {suggestions.map((product) => (
                  <button
                    key={product.id}
                    className="w-full text-left p-2 hover:bg-accent rounded-md transition-colors"
                    onClick={() => handleSearch(product.name)}
                  >
                    <div className="flex items-center gap-3">
                      <img 
                        src={product.image} 
                        alt={product.name}
                        className="w-8 h-8 object-cover rounded"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{product.name}</p>
                        <p className="text-xs text-muted-foreground">{product.brand} • {product.category}</p>
                      </div>
                      <p className="text-sm font-semibold">KSh {product.price.toLocaleString()}</p>
                    </div>
                  </button>
                ))}
              </div>
            ) : searchQuery.length >= 2 ? (
              <div className="p-4 text-center text-muted-foreground">
                <p>No products found for "{searchQuery}"</p>
              </div>
            ) : (
              <div className="p-2">
                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-muted-foreground mb-2 px-2">
                    Categories
                  </h4>
                  <div className="space-y-1">
                    {categories.map((category) => (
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
                
                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground mb-2 px-2">
                    Popular Searches
                  </h4>
                  <div className="space-y-1">
                    {popularSearches.map((search) => (
                      <button
                        key={search}
                        className="w-full text-left p-2 hover:bg-accent rounded-md transition-colors text-sm"
                        onClick={() => handleSearch(search)}
                      >
                        {search}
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