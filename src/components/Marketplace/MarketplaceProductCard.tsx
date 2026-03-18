import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, ShoppingCart, Truck } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { toast } from '@/hooks/use-toast';
import { Product } from '@/types';
import { cn } from '@/lib/utils';

interface Props {
  product: Product;
  compact?: boolean;
}

const MarketplaceProductCard: React.FC<Props> = ({ product, compact = false }) => {
  const { addItem } = useCart();
  const [imgErr, setImgErr] = useState(false);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (addItem(product)) {
      toast({ title: "Added to cart", description: product.name });
    }
  };

  const discount = product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const imgSrc = !imgErr && product.image?.trim() ? product.image : '/placeholder.svg';

  return (
    <Link to={`/product/${product.id}`} className="block group">
      <div className="bg-card border border-border/40 hover:border-accent/30 hover:shadow-lg transition-all duration-200 h-full flex flex-col rounded-sm overflow-hidden">
        {/* Image */}
        <div className="relative bg-white">
          <div className={cn("flex items-center justify-center p-2", compact ? "aspect-square" : "aspect-[4/3]")}>
            <img
              src={imgSrc}
              alt={product.name}
              className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
              onError={() => setImgErr(true)}
            />
          </div>
          {discount > 0 && (
            <div className="absolute top-1.5 right-1.5 bg-accent text-accent-foreground text-[10px] font-bold px-1.5 py-0.5 rounded-sm">
              -{discount}%
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-2 flex-1 flex flex-col gap-1">
          <h3 className={cn("font-medium text-foreground leading-snug line-clamp-2", compact ? "text-[11px]" : "text-xs")}>
            {product.name}
          </h3>

          <div className="mt-auto">
            <p className={cn("font-bold text-foreground", compact ? "text-sm" : "text-base")}>
              KSh {product.price.toLocaleString()}
            </p>
            {product.originalPrice && product.originalPrice > product.price && (
              <p className="text-[10px] text-muted-foreground line-through">
                KSh {product.originalPrice.toLocaleString()}
              </p>
            )}
          </div>

          {!compact && (
            <>
              <div className="flex items-center gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={cn("w-2.5 h-2.5", i < Math.floor(product.rating) ? "fill-warning text-warning" : "text-muted-foreground/20")} />
                ))}
                <span className="text-[9px] text-muted-foreground ml-1">({product.reviews})</span>
              </div>

              <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                <Truck className="w-3 h-3 text-accent" />
                <span>{product.inStock ? 'Express 1-3 day delivery' : 'Out of stock'}</span>
              </div>
            </>
          )}

          {!compact && product.inStock && (
            <button
              onClick={handleAdd}
              className="mt-1.5 w-full bg-accent hover:bg-accent/90 text-accent-foreground text-[11px] font-bold py-1.5 rounded-sm flex items-center justify-center gap-1 transition-colors"
            >
              <ShoppingCart className="w-3 h-3" />
              Add to Cart
            </button>
          )}
        </div>
      </div>
    </Link>
  );
};

export default MarketplaceProductCard;
