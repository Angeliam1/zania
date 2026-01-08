import React from 'react';
import { Link } from 'react-router-dom';
import { Scale, X, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCompare } from '@/context/CompareContext';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { cn } from '@/lib/utils';

const CompareFloatingBar = () => {
  const { compareIds, removeFromCompare, clearCompare, compareCount } = useCompare();
  const { products } = useDatabaseProducts();

  if (compareCount === 0) {
    return null;
  }

  const compareProducts = compareIds
    .map(id => products.find(p => p.id === id))
    .filter(Boolean);

  return (
    <div 
      className={cn(
        'fixed bottom-20 md:bottom-4 left-4 right-4 z-50',
        'bg-white border shadow-2xl rounded-xl p-3',
        'transition-all duration-300 ease-out',
        'max-w-2xl mx-auto'
      )}
    >
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 shrink-0">
          <Scale className="w-5 h-5 text-primary" />
          <Badge variant="secondary">{compareCount}</Badge>
        </div>

        <div className="flex-1 flex gap-2 overflow-x-auto scrollbar-hide">
          {compareProducts.map((product) => (
            <div
              key={product!.id}
              className="relative shrink-0 w-12 h-12 bg-gray-100 rounded-lg overflow-hidden group"
            >
              <img
                src={product!.image_url || '/placeholder.svg'}
                alt={product!.name}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => removeFromCompare(product!.id)}
                className="absolute -top-1 -right-1 w-5 h-5 bg-destructive text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={clearCompare}
            className="text-muted-foreground"
          >
            Clear
          </Button>
          <Link to="/compare">
            <Button size="sm" className="gap-1">
              Compare
              <ChevronRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CompareFloatingBar;
