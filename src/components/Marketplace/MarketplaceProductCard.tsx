import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Star, ShoppingCart, Truck, Store, Check } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { toast } from '@/hooks/use-toast';
import { Product, ProductVariant } from '@/types';
import { cn } from '@/lib/utils';

interface Props {
  product: Product;
  compact?: boolean;
}

const colorMap: Record<string, string> = {
  black: '#000000', white: '#FFFFFF', red: '#EF4444', blue: '#3B82F6',
  green: '#22C55E', yellow: '#EAB308', pink: '#EC4899', purple: '#A855F7',
  orange: '#F97316', gray: '#6B7280', grey: '#6B7280', silver: '#C0C0C0',
  gold: '#FFD700', brown: '#92400E', navy: '#1E3A5F', teal: '#14B8A6',
};

const MarketplaceProductCard: React.FC<Props> = ({ product, compact = false }) => {
  const { addItem } = useCart();
  const [imgErr, setImgErr] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    product.variants?.find(v => v.is_default) || product.variants?.[0] || null
  );

  const currentPrice = selectedVariant?.price ?? product.price;
  const currentStock = selectedVariant?.stock_quantity ?? product.stockLevel ?? 0;
  const isInStock = selectedVariant ? currentStock > 0 : product.inStock;

  const variantGroups = useMemo(() => {
    if (!product.variants || product.variants.length <= 1) return {};
    const groups: Record<string, { values: string[]; variants: ProductVariant[] }> = {};
    for (const v of product.variants) {
      for (const [key, value] of Object.entries(v.attributes)) {
        if (!groups[key]) groups[key] = { values: [], variants: [] };
        if (!groups[key].values.includes(value)) groups[key].values.push(value);
        groups[key].variants.push(v);
      }
    }
    return groups;
  }, [product.variants]);

  const handleVariantSelect = (attrKey: string, value: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const match = product.variants?.find(v => v.attributes[attrKey] === value);
    if (match) setSelectedVariant(match);
  };

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isInStock) return;
    const cartProduct = {
      ...product,
      id: selectedVariant ? `${product.id}__${selectedVariant.id}` : product.id,
      price: currentPrice,
      stockLevel: currentStock,
      inStock: isInStock,
    };
    if (addItem(cartProduct)) {
      const label = selectedVariant ? ` (${selectedVariant.name}: ${selectedVariant.value})` : '';
      toast({ title: "Added to cart", description: `${product.name}${label}` });
    }
  };

  const discount = product.originalPrice && product.originalPrice > currentPrice
    ? Math.round(((product.originalPrice - currentPrice) / product.originalPrice) * 100)
    : 0;

  const imgSrc = !imgErr && product.image?.trim() ? product.image : '/placeholder.svg';

  return (
    <Link to={`/product/${product.id}`} className="block group h-full">
      <div className="bg-card border border-border/30 hover:border-accent/30 hover:shadow-xl transition-all duration-200 h-full flex flex-col rounded-xl overflow-hidden">
        {/* Image */}
        <div className="relative bg-white">
          <div className={cn("flex items-center justify-center p-2.5", compact ? "aspect-square" : "aspect-[4/3]")}>
            <img
              src={imgSrc}
              alt={product.name}
              className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
              onError={() => setImgErr(true)}
            />
          </div>
          {discount > 0 && (
            <div className="absolute top-2 left-2 bg-destructive text-destructive-foreground text-[10px] font-black px-2 py-0.5 rounded-md shadow-sm">
              -{discount}%
            </div>
          )}
          {!isInStock && (
            <div className="absolute inset-0 bg-background/50 flex items-center justify-center">
              <span className="text-xs font-bold text-foreground bg-card/90 px-3 py-1 rounded-md">Out of Stock</span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-2.5 flex-1 flex flex-col gap-1">
          <h3 className={cn("font-semibold text-foreground leading-snug line-clamp-2", compact ? "text-[11px]" : "text-xs")}>
            {product.name}
          </h3>

          {!compact && product.vendorName && (
            <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
              <Store className="w-3 h-3 text-primary/60" />
              <span className="truncate">{product.vendorName}</span>
              {product.vendorVerified && <Check className="w-3 h-3 text-primary" />}
            </div>
          )}

          {/* Variant selectors */}
          {!compact && Object.keys(variantGroups).length > 0 && (
            <VariantSwatches
              variantGroups={variantGroups}
              selectedVariant={selectedVariant}
              onSelect={handleVariantSelect}
            />
          )}

          <div className="mt-auto pt-1">
            <p className={cn("font-black text-foreground", compact ? "text-sm" : "text-base")}>
              KSh {currentPrice.toLocaleString()}
            </p>
            {product.originalPrice && product.originalPrice > currentPrice && (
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
                <span>{isInStock ? 'Free 1-3 day delivery' : 'Notify when available'}</span>
              </div>
            </>
          )}

          {!compact && isInStock && (
            <button
              onClick={handleAdd}
              className="mt-1.5 w-full bg-accent hover:bg-accent/90 text-accent-foreground text-[11px] font-bold py-2 rounded-lg flex items-center justify-center gap-1 transition-colors shadow-sm hover:shadow-md"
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

/* Extracted variant swatch sub-component */
const VariantSwatches: React.FC<{
  variantGroups: Record<string, { values: string[]; variants: ProductVariant[] }>;
  selectedVariant: ProductVariant | null;
  onSelect: (attrKey: string, value: string, e: React.MouseEvent) => void;
}> = ({ variantGroups, selectedVariant, onSelect }) => (
  <div className="space-y-1 mt-0.5">
    {Object.entries(variantGroups).slice(0, 2).map(([attrKey, { values }]) => {
      const isColor = attrKey.toLowerCase().includes('color');
      return (
        <div key={attrKey} className="flex flex-wrap gap-1">
          {isColor ? (
            values.slice(0, 5).map(val => {
              const hex = colorMap[val.toLowerCase().trim()];
              const isSelected = selectedVariant?.attributes[attrKey] === val;
              return (
                <button
                  key={val}
                  onClick={(e) => onSelect(attrKey, val, e)}
                  className={cn(
                    "w-5 h-5 rounded-full border-2 transition-all",
                    isSelected ? "border-primary ring-1 ring-primary/30 scale-110" : "border-border/50 hover:border-primary/40"
                  )}
                  title={val}
                >
                  <div className="w-full h-full rounded-full" style={{ backgroundColor: hex || '#ccc' }} />
                </button>
              );
            })
          ) : (
            values.slice(0, 4).map(val => {
              const isSelected = selectedVariant?.attributes[attrKey] === val;
              return (
                <button
                  key={val}
                  onClick={(e) => onSelect(attrKey, val, e)}
                  className={cn(
                    "px-1.5 py-0.5 text-[9px] font-medium rounded border transition-all",
                    isSelected
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-muted/30 text-muted-foreground border-border/40 hover:border-primary/40"
                  )}
                >
                  {val}
                </button>
              );
            })
          )}
          {values.length > (isColor ? 5 : 4) && (
            <span className="text-[9px] text-muted-foreground self-center">+{values.length - (isColor ? 5 : 4)}</span>
          )}
        </div>
      );
    })}
  </div>
);

export default MarketplaceProductCard;
