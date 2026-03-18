import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { Product } from '@/types';
import MarketplaceProductCard from './MarketplaceProductCard';

interface Props {
  title: string;
  products: Product[];
  viewAllLink?: string;
  icon?: React.ReactNode;
}

const ProductSection: React.FC<Props> = ({ title, products, viewAllLink, icon }) => {
  if (products.length === 0) return null;

  return (
    <div className="mt-3">
      <div className="bg-card border border-border/40 rounded-sm overflow-hidden">
        <div className="flex items-center justify-between px-3 py-2 border-b border-border/30">
          <div className="flex items-center gap-1.5">
            {icon}
            <h2 className="text-sm font-bold text-foreground">{title}</h2>
          </div>
          {viewAllLink && (
            <Link to={viewAllLink} className="text-accent text-[11px] font-semibold flex items-center gap-0.5 hover:underline">
              SEE ALL <ChevronRight className="w-3 h-3" />
            </Link>
          )}
        </div>
        <div className="p-2">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2">
            {products.slice(0, 12).map((p) => (
              <MarketplaceProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductSection;
