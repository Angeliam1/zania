import React, { useState, useMemo } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Filter, X, Star, SlidersHorizontal, ChevronDown } from 'lucide-react';
import { useCategories } from '@/hooks/useCategories';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { convertDatabaseProductToProduct, extractVariantFilters } from '@/utils/productUtils';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

interface FilterDrawerProps {
  onFiltersChange: (filters: any) => void;
  filters: any;
}

const ProductFiltersDrawer: React.FC<FilterDrawerProps> = ({ onFiltersChange, filters }) => {
  const { categories: dbCategories } = useCategories();
  const { products: dbProducts } = useDatabaseProducts();
  const [open, setOpen] = useState(false);
  const [priceRange, setPriceRange] = useState(filters.priceRange || [0, 200000]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>(filters.selectedBrands || []);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(filters.selectedCategories || []);
  const [selectedAttributes, setSelectedAttributes] = useState<Record<string, string[]>>(filters.selectedAttributes || {});
  const [rating, setRating] = useState(filters.rating || 0);
  const [inStock, setInStock] = useState(filters.inStock || false);
  const [onSale, setOnSale] = useState(filters.onSale || false);

  const brands = ['Apple', 'Samsung', 'LG', 'Sony', 'Dell', 'HP', 'Dyson', 'Ninja', 'Infinix', 'Tecno', 'Redmi', 'Oppo', 'Vivo', 'OnePlus', 'TCL', 'Ramtons'];

  const variantFilters = useMemo(() => {
    const products = dbProducts.map(convertDatabaseProductToProduct);
    return extractVariantFilters(products);
  }, [dbProducts]);

  const handleBrandChange = (brand: string, checked: boolean) => {
    setSelectedBrands(prev => checked ? [...prev, brand] : prev.filter(b => b !== brand));
  };

  const handleCategoryChange = (category: string, checked: boolean) => {
    setSelectedCategories(prev => checked ? [...prev, category] : prev.filter(c => c !== category));
  };

  const handleAttributeChange = (attrKey: string, value: string, checked: boolean) => {
    setSelectedAttributes(prev => {
      const current = prev[attrKey] || [];
      const updated = checked ? [...current, value] : current.filter(v => v !== value);
      if (updated.length === 0) {
        const { [attrKey]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [attrKey]: updated };
    });
  };

  const applyFilters = () => {
    onFiltersChange({ priceRange, selectedBrands, selectedCategories, selectedAttributes, rating, inStock, onSale });
    setOpen(false);
  };

  const clearFilters = () => {
    setPriceRange([0, 200000]);
    setSelectedBrands([]);
    setSelectedCategories([]);
    setSelectedAttributes({});
    setRating(0);
    setInStock(false);
    setOnSale(false);
    onFiltersChange({ priceRange: [0, 200000], selectedBrands: [], selectedCategories: [], selectedAttributes: {}, rating: 0, inStock: false, onSale: false });
    setOpen(false);
  };

  const attrFilterCount = Object.values(selectedAttributes).reduce((sum, arr) => sum + arr.length, 0);
  const activeFiltersCount = selectedBrands.length + selectedCategories.length + attrFilterCount +
    (rating > 0 ? 1 : 0) + (inStock ? 1 : 0) + (onSale ? 1 : 0) +
    (priceRange[0] > 0 || priceRange[1] < 200000 ? 1 : 0);

  const FilterSection = ({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) => (
    <Collapsible defaultOpen={defaultOpen}>
      <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
        <h4 className="font-semibold text-sm text-foreground">{title}</h4>
        <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform duration-200 data-[state=open]:rotate-180" />
      </CollapsibleTrigger>
      <CollapsibleContent className="pt-2 pb-1">
        {children}
      </CollapsibleContent>
    </Collapsible>
  );

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="relative gap-2">
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {activeFiltersCount > 0 && (
            <Badge className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-[10px] bg-primary text-primary-foreground">
              {activeFiltersCount}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-full sm:w-[380px] flex flex-col p-0">
        <SheetHeader className="px-6 pt-6 pb-4 border-b border-border">
          <SheetTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-lg">
              <Filter className="h-5 w-5 text-primary" />
              Filters
            </span>
            {activeFiltersCount > 0 && (
              <Button variant="ghost" size="sm" onClick={clearFilters} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                <X className="h-4 w-4 mr-1" />
                Clear ({activeFiltersCount})
              </Button>
            )}
          </SheetTitle>
        </SheetHeader>

        {/* Active Filter Chips */}
        {activeFiltersCount > 0 && (
          <div className="px-6 py-3 border-b border-border bg-muted/30">
            <div className="flex flex-wrap gap-1.5">
              {selectedCategories.map(cat => (
                <Badge key={cat} variant="secondary" className="text-xs gap-1 cursor-pointer hover:bg-destructive/10" onClick={() => handleCategoryChange(cat, false)}>
                  {cat} <X className="h-3 w-3" />
                </Badge>
              ))}
              {selectedBrands.map(brand => (
                <Badge key={brand} variant="secondary" className="text-xs gap-1 cursor-pointer hover:bg-destructive/10" onClick={() => handleBrandChange(brand, false)}>
                  {brand} <X className="h-3 w-3" />
                </Badge>
              ))}
              {Object.entries(selectedAttributes).flatMap(([key, vals]) =>
                vals.map(val => (
                  <Badge key={`${key}-${val}`} variant="secondary" className="text-xs gap-1 cursor-pointer hover:bg-destructive/10" onClick={() => handleAttributeChange(key, val, false)}>
                    {val} <X className="h-3 w-3" />
                  </Badge>
                ))
              )}
              {rating > 0 && (
                <Badge variant="secondary" className="text-xs gap-1 cursor-pointer hover:bg-destructive/10" onClick={() => setRating(0)}>
                  {rating}★+ <X className="h-3 w-3" />
                </Badge>
              )}
              {inStock && (
                <Badge variant="secondary" className="text-xs gap-1 cursor-pointer hover:bg-destructive/10" onClick={() => setInStock(false)}>
                  In Stock <X className="h-3 w-3" />
                </Badge>
              )}
              {onSale && (
                <Badge variant="secondary" className="text-xs gap-1 cursor-pointer hover:bg-destructive/10" onClick={() => setOnSale(false)}>
                  On Sale <X className="h-3 w-3" />
                </Badge>
              )}
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-1">
          <FilterSection title="Price Range (KSh)">
            <Slider value={priceRange} onValueChange={setPriceRange} max={200000} step={1000} className="mb-3" />
            <div className="flex justify-between text-xs text-muted-foreground font-medium">
              <span className="bg-muted px-2 py-1 rounded">KSh {priceRange[0].toLocaleString()}</span>
              <span className="bg-muted px-2 py-1 rounded">KSh {priceRange[1].toLocaleString()}</span>
            </div>
          </FilterSection>
          <Separator />

          <FilterSection title="Categories">
            <div className="space-y-2.5 max-h-48 overflow-y-auto">
              {dbCategories.map((category) => (
                <div key={category.id} className="flex items-center space-x-2">
                  <Checkbox id={`drawer-${category.id}`} checked={selectedCategories.includes(category.name)} onCheckedChange={(checked) => handleCategoryChange(category.name, checked as boolean)} />
                  <label htmlFor={`drawer-${category.id}`} className="text-sm cursor-pointer flex-1">{category.name}</label>
                </div>
              ))}
            </div>
          </FilterSection>
          <Separator />

          <FilterSection title="Brands">
            <div className="space-y-2.5 max-h-48 overflow-y-auto">
              {brands.map((brand) => (
                <div key={brand} className="flex items-center space-x-2">
                  <Checkbox id={`drawer-brand-${brand}`} checked={selectedBrands.includes(brand)} onCheckedChange={(checked) => handleBrandChange(brand, checked as boolean)} />
                  <label htmlFor={`drawer-brand-${brand}`} className="text-sm cursor-pointer flex-1">{brand}</label>
                </div>
              ))}
            </div>
          </FilterSection>
          <Separator />

          {/* Dynamic Variant Attribute Filters */}
          {Object.entries(variantFilters).map(([attrKey, values]) => (
            <React.Fragment key={attrKey}>
              <FilterSection title={attrKey}>
                <div className="space-y-2.5 max-h-48 overflow-y-auto">
                  {values.map(val => (
                    <div key={val} className="flex items-center space-x-2">
                      <Checkbox
                        id={`drawer-attr-${attrKey}-${val}`}
                        checked={(selectedAttributes[attrKey] || []).includes(val)}
                        onCheckedChange={(checked) => handleAttributeChange(attrKey, val, checked as boolean)}
                      />
                      <label htmlFor={`drawer-attr-${attrKey}-${val}`} className="text-sm cursor-pointer flex-1">{val}</label>
                    </div>
                  ))}
                </div>
              </FilterSection>
              <Separator />
            </React.Fragment>
          ))}

          <FilterSection title="Minimum Rating">
            <div className="space-y-2.5">
              {[4, 3, 2, 1].map((stars) => (
                <div key={stars} className="flex items-center space-x-2">
                  <Checkbox id={`drawer-rating-${stars}`} checked={rating === stars} onCheckedChange={() => setRating(rating === stars ? 0 : stars)} />
                  <label htmlFor={`drawer-rating-${stars}`} className="flex items-center text-sm cursor-pointer">
                    {Array.from({ length: stars }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    ))}
                    {Array.from({ length: 5 - stars }).map((_, i) => (
                      <Star key={`e-${i}`} className="h-4 w-4 text-muted-foreground/30" />
                    ))}
                    <span className="ml-2 text-muted-foreground">& up</span>
                  </label>
                </div>
              ))}
            </div>
          </FilterSection>
          <Separator />

          <FilterSection title="Availability">
            <div className="space-y-2.5">
              <div className="flex items-center space-x-2">
                <Checkbox id="drawer-in-stock" checked={inStock} onCheckedChange={(checked) => setInStock(checked as boolean)} />
                <label htmlFor="drawer-in-stock" className="text-sm cursor-pointer">In Stock Only</label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="drawer-on-sale" checked={onSale} onCheckedChange={(checked) => setOnSale(checked as boolean)} />
                <label htmlFor="drawer-on-sale" className="text-sm cursor-pointer">On Sale</label>
              </div>
            </div>
          </FilterSection>
        </div>

        <div className="px-6 py-4 border-t border-border bg-card">
          <Button onClick={applyFilters} className="w-full h-11 font-semibold">
            Show Results
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default ProductFiltersDrawer;
