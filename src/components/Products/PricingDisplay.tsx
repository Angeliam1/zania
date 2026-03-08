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
  currency = 'KSh',
  showSavings = true,
  size = 'md'
}) => {
  const hasDiscount = originalPrice && originalPrice > price;
  const discountPercent = hasDiscount ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;
  const savings = hasDiscount ? originalPrice - price : 0;

  const sizeClasses = {
    sm: { price: 'text-lg font-bold', original: 'text-sm', savings: 'text-xs', badge: 'text-[10px] px-1.5 py-0.5' },
    md: { price: 'text-2xl font-bold', original: 'text-base', savings: 'text-sm', badge: 'text-xs px-2 py-0.5' },
    lg: { price: 'text-3xl font-extrabold', original: 'text-xl', savings: 'text-base', badge: 'text-sm px-2.5 py-1' },
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center flex-wrap gap-2">
        <span className={`${sizeClasses[size].price} text-foreground`}>
          {currency} {price.toLocaleString()}
        </span>
        
        {hasDiscount && (
          <>
            <span className={`${sizeClasses[size].original} text-muted-foreground line-through`}>
              {currency} {originalPrice.toLocaleString()}
            </span>
            <Badge variant="destructive" className={`${sizeClasses[size].badge} font-bold`}>
              -{discountPercent}%
            </Badge>
          </>
        )}
      </div>

      {hasDiscount && showSavings && (
        <div className={`${sizeClasses[size].savings} text-green-600 dark:text-green-400 font-semibold flex items-center gap-1`}>
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          You save {currency} {savings.toLocaleString()}
        </div>
      )}
    </div>
  );
};

export default PricingDisplay;
