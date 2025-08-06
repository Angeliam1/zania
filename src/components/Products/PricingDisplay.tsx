import React from 'react';
import { Badge } from '@/components/ui/badge';

interface PricingDisplayProps {
  price: number;
  originalPrice?: number;
  currency?: string;
  showSavings?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const PricingDisplay: React.FC<PricingDisplayProps> = ({
  price,
  originalPrice,
  currency = 'KSH',
  showSavings = true,
  size = 'md'
}) => {
  const hasDiscount = originalPrice && originalPrice > price;
  const discountPercent = hasDiscount ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;
  const savings = hasDiscount ? originalPrice - price : 0;

  const sizeClasses = {
    sm: {
      price: 'text-lg font-bold',
      original: 'text-sm',
      savings: 'text-xs',
      badge: 'text-xs'
    },
    md: {
      price: 'text-2xl font-bold',
      original: 'text-lg',
      savings: 'text-sm',
      badge: 'text-sm'
    },
    lg: {
      price: 'text-3xl font-bold',
      original: 'text-xl',
      savings: 'text-base',
      badge: 'text-base'
    }
  };

  return (
    <div className="space-y-2">
      {/* Main Price Display */}
      <div className="flex items-center space-x-3">
        <span className={`${sizeClasses[size].price} text-blue-600`}>
          {currency} {price.toLocaleString()}
        </span>
        
        {hasDiscount && (
          <>
            <span className={`${sizeClasses[size].original} text-gray-500 line-through`}>
              {currency} {originalPrice.toLocaleString()}
            </span>
            <Badge variant="sale" className={sizeClasses[size].badge}>
              -{discountPercent}%
            </Badge>
          </>
        )}
      </div>

      {/* Savings Information */}
      {hasDiscount && showSavings && (
        <div className={`${sizeClasses[size].savings} text-green-600 font-semibold`}>
          You save {currency} {savings.toLocaleString()}!
        </div>
      )}
    </div>
  );
};

export default PricingDisplay;