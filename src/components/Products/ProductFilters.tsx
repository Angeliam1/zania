import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Star, Filter, X } from 'lucide-react';
import { useCategories } from '@/hooks/useCategories';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { convertDatabaseProductToProduct, extractVariantFilters } from '@/utils/productUtils';

interface FilterProps {
  onFiltersChange: (filters: any) => void;
}

const ProductFilters: React.FC<FilterProps> = ({ onFiltersChange }) => {
  const { categories: dbCategories } = useCategories();
  const { products: dbProducts } = useDatabaseProducts();
  const [priceRange, setPriceRange] = useState([0, 200000]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedAttributes, setSelectedAttributes] = useState<Record<string, string[]>>({});
  const [rating, setRating] = useState(0);
  const [inStock, setInStock] = useState(false);
  const [onSale, setOnSale] = useState(false);

  const brands = ['Apple', 'Samsung', 'LG', 'Sony', 'Dell', 'HP', 'Dyson', 'Ninja', 'Infinix', 'Tecno', 'Redmi', 'Oppo', 'Vivo', 'OnePlus'];

  // Extract variant attribute filters dynamically from products
  const variantFilters = useMemo(() => {
    const products = dbProducts.map(convertDatabaseProductToProduct);
    return extractVariantFilters(products);
  }, [dbProducts]);

  const notifyFiltersChange = React.useCallback(() => {
    onFiltersChange({
      priceRange,
      selectedBrands,
      selectedCategories,
      selectedAttributes,
      rating,
      inStock,
      onSale
    });
  }, [priceRange, selectedBrands, selectedCategories, selectedAttributes, rating, inStock, onSale, onFiltersChange]);

  React.useEffect(() => {
    notifyFiltersChange();
  }, [notifyFiltersChange]);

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

  const clearFilters = () => {
    setPriceRange([0, 200000]);
    setSelectedBrands([]);
    setSelectedCategories([]);
    setSelectedAttributes({});
    setRating(0);
    setInStock(false);
    setOnSale(false);
    onFiltersChange({
      priceRange: [0, 200000], selectedBrands: [], selectedCategories: [], selectedAttributes: {},
      rating: 0, inStock: false, onSale: false
    });
  };

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Filter className="h-5 w-5" />
          Filters
        </CardTitle>
        <Button variant="ghost" size="sm" onClick={clearFilters} className="hover:bg-destructive/10 hover:text-destructive transition-colors">
          <X className="h-4 w-4 mr-1" />
          Clear
        </Button>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Price Range */}
        <div>
          <h4 className="font-medium mb-3">Price Range (KSh)</h4>
          <Slider value={priceRange} onValueChange={setPriceRange} max={200000} step={1000} className="mb-2" />
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>KSh {priceRange[0].toLocaleString()}</span>
            <span>KSh {priceRange[1].toLocaleString()}</span>
          </div>
        </div>

        {/* Categories */}
        <div>
          <h4 className="font-medium mb-3">Categories</h4>
          <div className="space-y-2">
            {dbCategories.map((category) => (
              <div key={category.id} className="flex items-center space-x-2">
                <Checkbox id={category.id} checked={selectedCategories.includes(category.name)} onCheckedChange={(checked) => handleCategoryChange(category.name, checked as boolean)} />
                <label htmlFor={category.id} className="text-sm cursor-pointer">{category.name}</label>
              </div>
            ))}
          </div>
        </div>

        {/* Brands */}
        <div>
          <h4 className="font-medium mb-3">Brands</h4>
          <div className="space-y-2">
            {brands.map((brand) => (
              <div key={brand} className="flex items-center space-x-2">
                <Checkbox id={brand} checked={selectedBrands.includes(brand)} onCheckedChange={(checked) => handleBrandChange(brand, checked as boolean)} />
                <label htmlFor={brand} className="text-sm cursor-pointer">{brand}</label>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic Variant Attribute Filters (Color, RAM, Storage, etc.) */}
        {Object.entries(variantFilters).map(([attrKey, values]) => (
          <div key={attrKey}>
            <h4 className="font-medium mb-3 capitalize">{attrKey}</h4>
            <div className="space-y-2">
              {values.map(val => (
                <div key={val} className="flex items-center space-x-2">
                  <Checkbox
                    id={`attr-${attrKey}-${val}`}
                    checked={(selectedAttributes[attrKey] || []).includes(val)}
                    onCheckedChange={(checked) => handleAttributeChange(attrKey, val, checked as boolean)}
                  />
                  <label htmlFor={`attr-${attrKey}-${val}`} className="text-sm cursor-pointer">{val}</label>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Rating */}
        <div>
          <h4 className="font-medium mb-3">Minimum Rating</h4>
          <div className="space-y-2">
            {[4, 3, 2, 1].map((stars) => (
              <div key={stars} className="flex items-center space-x-2">
                <Checkbox id={`rating-${stars}`} checked={rating === stars} onCheckedChange={() => setRating(rating === stars ? 0 : stars)} />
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
              <Checkbox id="in-stock" checked={inStock} onCheckedChange={(checked) => setInStock(checked as boolean)} />
              <label htmlFor="in-stock" className="text-sm cursor-pointer">In Stock</label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="on-sale" checked={onSale} onCheckedChange={(checked) => setOnSale(checked as boolean)} />
              <label htmlFor="on-sale" className="text-sm cursor-pointer">On Sale</label>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProductFilters;
