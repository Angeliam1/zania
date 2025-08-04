import React, { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Filter, X, Star } from 'lucide-react';
import { useCategories } from '@/hooks/useCategories';

interface FilterDrawerProps {
  onFiltersChange: (filters: any) => void;
  filters: any;
}

const ProductFiltersDrawer: React.FC<FilterDrawerProps> = ({ onFiltersChange, filters }) => {
  const { categories: dbCategories } = useCategories();
  const [open, setOpen] = useState(false);
  const [priceRange, setPriceRange] = useState(filters.priceRange || [0, 200000]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>(filters.selectedBrands || []);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(filters.selectedCategories || []);
  const [rating, setRating] = useState(filters.rating || 0);
  const [inStock, setInStock] = useState(filters.inStock || false);
  const [onSale, setOnSale] = useState(filters.onSale || false);

  const brands = ['Apple', 'Samsung', 'LG', 'Sony', 'Dell', 'HP', 'Dyson', 'Ninja', 'Infinix', 'Tecno', 'Redmi', 'Oppo', 'Vivo', 'OnePlus', 'TCL', 'Ramtons'];

  const handleBrandChange = (brand: string, checked: boolean) => {
    setSelectedBrands(prev => 
      checked ? [...prev, brand] : prev.filter(b => b !== brand)
    );
  };

  const handleCategoryChange = (category: string, checked: boolean) => {
    setSelectedCategories(prev => 
      checked ? [...prev, category] : prev.filter(c => c !== category)
    );
  };

  const applyFilters = () => {
    onFiltersChange({
      priceRange,
      selectedBrands,
      selectedCategories,
      rating,
      inStock,
      onSale
    });
    setOpen(false);
  };

  const clearFilters = () => {
    setPriceRange([0, 200000]);
    setSelectedBrands([]);
    setSelectedCategories([]);
    setRating(0);
    setInStock(false);
    setOnSale(false);
    
    onFiltersChange({
      priceRange: [0, 200000],
      selectedBrands: [],
      selectedCategories: [],
      rating: 0,
      inStock: false,
      onSale: false
    });
    setOpen(false);
  };

  const activeFiltersCount = selectedBrands.length + selectedCategories.length + 
    (rating > 0 ? 1 : 0) + (inStock ? 1 : 0) + (onSale ? 1 : 0) +
    (priceRange[0] > 0 || priceRange[1] < 200000 ? 1 : 0);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" className="relative">
          <Filter className="h-4 w-4 mr-2" />
          Filters
          {activeFiltersCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center">
              {activeFiltersCount}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-full sm:w-[400px] overflow-y-auto">
        <SheetHeader className="mb-6">
          <SheetTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filters
            </span>
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X className="h-4 w-4 mr-1" />
              Clear All
            </Button>
          </SheetTitle>
        </SheetHeader>

        <div className="space-y-6">
          {/* Price Range */}
          <div>
            <h4 className="font-medium mb-3">Price Range (KSh)</h4>
            <Slider
              value={priceRange}
              onValueChange={setPriceRange}
              max={200000}
              step={1000}
              className="mb-3"
            />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>KSh {priceRange[0].toLocaleString()}</span>
              <span>KSh {priceRange[1].toLocaleString()}</span>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-medium mb-3">Categories</h4>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {dbCategories.map((category) => (
                <div key={category.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={category.id}
                    checked={selectedCategories.includes(category.name)}
                    onCheckedChange={(checked) => handleCategoryChange(category.name, checked as boolean)}
                  />
                  <label htmlFor={category.id} className="text-sm cursor-pointer">
                    {category.name}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Brands */}
          <div>
            <h4 className="font-medium mb-3">Brands</h4>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {brands.map((brand) => (
                <div key={brand} className="flex items-center space-x-2">
                  <Checkbox
                    id={brand}
                    checked={selectedBrands.includes(brand)}
                    onCheckedChange={(checked) => handleBrandChange(brand, checked as boolean)}
                  />
                  <label htmlFor={brand} className="text-sm cursor-pointer">
                    {brand}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Rating */}
          <div>
            <h4 className="font-medium mb-3">Minimum Rating</h4>
            <div className="space-y-2">
              {[4, 3, 2, 1].map((stars) => (
                <div key={stars} className="flex items-center space-x-2">
                  <Checkbox
                    id={`rating-${stars}`}
                    checked={rating === stars}
                    onCheckedChange={() => setRating(rating === stars ? 0 : stars)}
                  />
                  <label htmlFor={`rating-${stars}`} className="flex items-center text-sm cursor-pointer">
                    {Array.from({ length: stars }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    ))}
                    <span className="ml-1">& up</span>
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Availability */}
          <div>
            <h4 className="font-medium mb-3">Availability</h4>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="in-stock" 
                  checked={inStock}
                  onCheckedChange={(checked) => setInStock(checked as boolean)}
                />
                <label htmlFor="in-stock" className="text-sm cursor-pointer">
                  In Stock Only
                </label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="on-sale" 
                  checked={onSale}
                  onCheckedChange={(checked) => setOnSale(checked as boolean)}
                />
                <label htmlFor="on-sale" className="text-sm cursor-pointer">
                  On Sale
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Apply Filters Button */}
        <div className="sticky bottom-0 pt-6 bg-background border-t">
          <Button onClick={applyFilters} className="w-full">
            Apply Filters
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default ProductFiltersDrawer;