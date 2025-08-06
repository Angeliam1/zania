import React from 'react';
import { Badge } from '@/components/ui/badge';

interface StockIndicatorProps {
  stock: number;
  sold?: number;
  showProgressBar?: boolean;
}

const StockIndicator: React.FC<StockIndicatorProps> = ({
  stock,
  sold = 0,
  showProgressBar = true
}) => {
  const total = stock + sold;
  const soldPercentage = total > 0 ? (sold / total) * 100 : 0;
  
  const getStockStatus = () => {
    if (stock <= 5) return { text: `Only ${stock} left!`, variant: 'stockLow' as const, color: 'text-red-600' };
    if (stock <= 10) return { text: `${stock} items left`, variant: 'default' as const, color: 'text-orange-600' };
    return { text: `${stock} in stock`, variant: 'secondary' as const, color: 'text-green-600' };
  };

  const status = getStockStatus();

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <Badge variant={status.variant} className="text-xs">
          {status.text}
        </Badge>
        {sold > 0 && (
          <span className="text-gray-500">{sold} sold</span>
        )}
      </div>
      
      {showProgressBar && sold > 0 && (
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className={`h-2 rounded-full transition-all duration-300 ${
              stock <= 5 ? 'bg-red-500' : stock <= 10 ? 'bg-orange-500' : 'bg-green-500'
            }`}
            style={{ width: `${Math.min(soldPercentage, 100)}%` }}
          />
        </div>
      )}
    </div>
  );
};

export default StockIndicator;