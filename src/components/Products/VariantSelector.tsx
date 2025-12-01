import React from 'react';
import { ProductVariant } from '@/types';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';

interface VariantSelectorProps {
  variants: ProductVariant[];
  selectedVariant: ProductVariant;
  onVariantChange: (variant: ProductVariant) => void;
}

const VariantSelector: React.FC<VariantSelectorProps> = ({
  variants,
  selectedVariant,
  onVariantChange,
}) => {
  if (!variants || variants.length <= 1) {
    return null;
  }

  // Extract all unique attribute types
  const attributeTypes = Array.from(
    new Set(variants.flatMap(v => Object.keys(v.attributes)))
  );

  // Group variants by attribute combinations
  const getVariantsByAttribute = (attributeKey: string) => {
    const uniqueValues = Array.from(
      new Set(variants.map(v => v.attributes[attributeKey]).filter(Boolean))
    );
    return uniqueValues;
  };

  // Check if we should use buttons or dropdown
  const shouldUseButtons = (values: string[]) => values.length <= 5;

  const handleAttributeChange = (attributeKey: string, value: string) => {
    // Find a variant that matches the selected attribute value
    // while keeping other attributes as close as possible to current selection
    const matchingVariant = variants.find(v => {
      // Must match the changed attribute
      if (v.attributes[attributeKey] !== value) return false;
      
      // Try to match other attributes from current selection
      const otherAttrs = attributeTypes.filter(key => key !== attributeKey);
      return otherAttrs.every(key => 
        !selectedVariant.attributes[key] || 
        v.attributes[key] === selectedVariant.attributes[key]
      );
    });

    if (matchingVariant) {
      onVariantChange(matchingVariant);
    }
  };

  return (
    <div className="space-y-4">
      {attributeTypes.map((attributeKey) => {
        const values = getVariantsByAttribute(attributeKey);
        const currentValue = selectedVariant.attributes[attributeKey];
        
        return (
          <div key={attributeKey} className="space-y-2">
            <Label className="text-base font-semibold capitalize">
              {attributeKey}
            </Label>
            
            {shouldUseButtons(values) ? (
              <div className="flex flex-wrap gap-2">
                {values.map((value) => {
                  const isAvailable = variants.some(
                    v => v.attributes[attributeKey] === value && v.stock_quantity > 0
                  );
                  const isSelected = currentValue === value;
                  
                  return (
                    <Button
                      key={value}
                      variant={isSelected ? 'default' : 'outline'}
                      size="sm"
                      disabled={!isAvailable}
                      onClick={() => handleAttributeChange(attributeKey, value)}
                      className="min-w-[80px]"
                    >
                      {value}
                    </Button>
                  );
                })}
              </div>
            ) : (
              <Select
                value={currentValue}
                onValueChange={(value) => handleAttributeChange(attributeKey, value)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={`Select ${attributeKey}`} />
                </SelectTrigger>
                <SelectContent>
                  {values.map((value) => {
                    const isAvailable = variants.some(
                      v => v.attributes[attributeKey] === value && v.stock_quantity > 0
                    );
                    
                    return (
                      <SelectItem
                        key={value}
                        value={value}
                        disabled={!isAvailable}
                      >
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
    </div>
  );
};

export default VariantSelector;
