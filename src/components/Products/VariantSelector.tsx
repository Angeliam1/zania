import React from 'react';
import { ProductVariant } from '@/types';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface VariantSelectorProps {
  variants: ProductVariant[];
  selectedVariant: ProductVariant;
  onVariantChange: (variant: ProductVariant) => void;
}

// Color name to CSS color mapping
const colorMap: Record<string, string> = {
  black: '#000000', white: '#FFFFFF', red: '#EF4444', blue: '#3B82F6',
  green: '#22C55E', yellow: '#EAB308', pink: '#EC4899', purple: '#A855F7',
  orange: '#F97316', gray: '#6B7280', grey: '#6B7280', silver: '#C0C0C0',
  gold: '#FFD700', brown: '#92400E', navy: '#1E3A5F', teal: '#14B8A6',
  cyan: '#06B6D4', maroon: '#7F1D1D', beige: '#F5F5DC', ivory: '#FFFFF0',
};

const isColorAttribute = (key: string) =>
  key.toLowerCase().includes('color') || key.toLowerCase().includes('colour');

const getColorHex = (value: string): string | null => {
  const lower = value.toLowerCase().trim();
  return colorMap[lower] || null;
};

const VariantSelector: React.FC<VariantSelectorProps> = ({
  variants,
  selectedVariant,
  onVariantChange,
}) => {
  if (!variants || variants.length <= 1) return null;

  const attributeTypes = Array.from(
    new Set(variants.flatMap(v => Object.keys(v.attributes)))
  );

  const getUniqueValues = (key: string) =>
    Array.from(new Set(variants.map(v => v.attributes[key]).filter(Boolean)));

  const handleAttributeChange = (attributeKey: string, value: string) => {
    const matchingVariant = variants.find(v => {
      if (v.attributes[attributeKey] !== value) return false;
      const otherAttrs = attributeTypes.filter(k => k !== attributeKey);
      return otherAttrs.every(k =>
        !selectedVariant.attributes[k] || v.attributes[k] === selectedVariant.attributes[k]
      );
    });
    if (matchingVariant) onVariantChange(matchingVariant);
  };

  return (
    <div className="space-y-5">
      {attributeTypes.map((attributeKey) => {
        const values = getUniqueValues(attributeKey);
        const currentValue = selectedVariant.attributes[attributeKey];
        const isColor = isColorAttribute(attributeKey);

        return (
          <div key={attributeKey} className="space-y-2.5">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-foreground capitalize">{attributeKey}:</span>
              <span className="text-sm text-muted-foreground">{currentValue}</span>
            </div>

            {isColor ? (
              /* Color swatches */
              <div className="flex flex-wrap gap-2">
                {values.map((value) => {
                  const hex = getColorHex(value);
                  const isAvailable = variants.some(
                    v => v.attributes[attributeKey] === value && v.stock_quantity > 0
                  );
                  const isSelected = currentValue === value;

                  return (
                    <button
                      key={value}
                      disabled={!isAvailable}
                      onClick={() => handleAttributeChange(attributeKey, value)}
                      className={cn(
                        "relative w-10 h-10 rounded-full border-2 transition-all duration-200",
                        isSelected
                          ? "border-primary ring-2 ring-primary/30 scale-110"
                          : "border-border hover:border-primary/50",
                        !isAvailable && "opacity-30 cursor-not-allowed"
                      )}
                      title={`${value}${!isAvailable ? ' (Out of Stock)' : ''}`}
                    >
                      {hex ? (
                        <div
                          className="w-full h-full rounded-full"
                          style={{ backgroundColor: hex }}
                        />
                      ) : (
                        <div className="w-full h-full rounded-full bg-muted flex items-center justify-center">
                          <span className="text-[8px] font-bold text-muted-foreground">{value.slice(0, 2)}</span>
                        </div>
                      )}
                      {!isAvailable && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-[120%] h-0.5 bg-destructive rotate-45 absolute" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            ) : values.length <= 6 ? (
              /* Button pills for RAM, Storage, Size etc. */
              <div className="flex flex-wrap gap-2">
                {values.map((value) => {
                  const isAvailable = variants.some(
                    v => v.attributes[attributeKey] === value && v.stock_quantity > 0
                  );
                  const isSelected = currentValue === value;
                  // Find variant with this value to show price difference
                  const matchingVariant = variants.find(v => v.attributes[attributeKey] === value);
                  const priceDiff = matchingVariant
                    ? matchingVariant.price - selectedVariant.price
                    : 0;

                  return (
                    <Button
                      key={value}
                      variant={isSelected ? 'default' : 'outline'}
                      size="sm"
                      disabled={!isAvailable}
                      onClick={() => handleAttributeChange(attributeKey, value)}
                      className={cn(
                        "min-w-[70px] h-10 rounded-xl relative",
                        isSelected && "ring-2 ring-primary/30",
                        !isAvailable && "opacity-40 line-through"
                      )}
                    >
                      <div className="flex flex-col items-center leading-tight">
                        <span className="text-xs font-semibold">{value}</span>
                        {priceDiff !== 0 && isAvailable && (
                          <span className={cn(
                            "text-[9px]",
                            priceDiff > 0 ? "text-muted-foreground" : "text-emerald-600"
                          )}>
                            {priceDiff > 0 ? '+' : ''}KSh {priceDiff.toLocaleString()}
                          </span>
                        )}
                      </div>
                    </Button>
                  );
                })}
              </div>
            ) : (
              /* Dropdown for many options */
              <Select
                value={currentValue}
                onValueChange={(value) => handleAttributeChange(attributeKey, value)}
              >
                <SelectTrigger className="w-full rounded-xl">
                  <SelectValue placeholder={`Select ${attributeKey}`} />
                </SelectTrigger>
                <SelectContent>
                  {values.map((value) => {
                    const isAvailable = variants.some(
                      v => v.attributes[attributeKey] === value && v.stock_quantity > 0
                    );
                    return (
                      <SelectItem key={value} value={value} disabled={!isAvailable}>
                        {value} {!isAvailable && '(Out of Stock)'}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            )}
          </div>
        );
      })}

      {/* Selected variant info */}
      {selectedVariant.sku && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>SKU: {selectedVariant.sku}</span>
          {selectedVariant.stock_quantity > 0 && selectedVariant.stock_quantity < 10 && (
            <Badge variant="secondary" className="text-[10px] bg-amber-500/10 text-amber-600 border-0">
              Only {selectedVariant.stock_quantity} left
            </Badge>
          )}
        </div>
      )}
    </div>
  );
};

export default VariantSelector;
