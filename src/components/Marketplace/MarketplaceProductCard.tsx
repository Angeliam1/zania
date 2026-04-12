import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Star, ShoppingCart, Check, Store } from 'lucide-react';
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
  const [adding, setAdding] = useState(false);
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
    if (!isInStock || adding) return;
    setAdding(true);
    const cartProduct = {
      ...product,
      id: selectedVariant ? `${product.id}__${selectedVariant.id}` : product.id,
      price: currentPrice,
      stockLevel: currentStock,
      inStock: isInStock,
    };
    if (addItem(cartProduct)) {
      const label = selectedVariant ? ` (${selectedVariant.name}: ${selectedVariant.value})` : '';
      toast({ title: "✓ Added to cart", description: `${product.name}${label}` });
    }
    setTimeout(() => setAdding(false), 600);
  };

  const discount = product.originalPrice && product.originalPrice > currentPrice
    ? Math.round(((product.originalPrice - currentPrice) / product.originalPrice) * 100)
    : 0;

  const imgSrc = !imgErr && product.image?.trim() ? product.image : '/placeholder.svg';

  return (
    <Link to={`/product/${product.id}`} className="block group h-full">
      <div className="bg-card border border-border/20 hover:border-accent/30 transition-all duration-200 h-full flex flex-col rounded-2xl overflow-hidden shadow-sm hover:shadow-lg">
        {/* Image — larger, cleaner */}
        <div className="relative bg-white">
          <div className="aspect-square flex items-center justify-center p-3">
            <img
              src={imgSrc}
              alt={product.name}
              className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
              onError={() => setImgErr(true)}
            />
          </div>
          {discount > 0 && (
            <div className="absolute top-2 left-2 bg-destructive text-destructive-foreground text-[10px] font-black px-2.5 py-1 rounded-lg shadow-sm">
              -{discount}%
            </div>
          )}
          {!isInStock && (
            <div className="absolute inset-0 bg-background/60 backdrop-blur-[2px] flex items-center justify-center">
              <span className="text-xs font-bold text-foreground bg-card/90 px-4 py-1.5 rounded-lg shadow">Out of Stock</span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-3 flex-1 flex flex-col gap-1.5">
          <h3 className="text-[13px] font-semibold text-foreground leading-snug line-clamp-2">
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

          {/* Pricing — bold and prominent */}
          <div className="mt-auto pt-1.5">
            <p className="text-lg font-black text-foreground leading-none">
              KSh {currentPrice.toLocaleString()}
            </p>
            {product.originalPrice && product.originalPrice > currentPrice && (
              <p className="text-[11px] text-muted-foreground line-through mt-0.5">
                KSh {product.originalPrice.toLocaleString()}
              </p>
            )}
          </div>

          {!compact && (
            <div className="flex items-center gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={cn("w-3 h-3", i < Math.floor(product.rating) ? "fill-warning text-warning" : "text-muted-foreground/20")} />
              ))}
              {product.reviews > 0 && (
                <span className="text-[10px] text-muted-foreground ml-1">({product.reviews})</span>
              )}
            </div>
          )}

          {/* Add to Cart — always visible, bigger */}
          {isInStock && (
            <button
              onClick={handleAdd}
              className={cn(
                "mt-2 w-full text-[12px] font-bold py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm active:scale-95",
                adding
                  ? "bg-primary text-primary-foreground"
                  : "bg-accent hover:bg-accent/90 text-accent-foreground hover:shadow-md"
              )}
            >
              <ShoppingCart className="w-4 h-4" />
              {adding ? 'Added ✓' : 'Add to Cart'}
            </button>
          )}
          {!isInStock && (
            <div className="mt-2 w-full text-[12px] font-medium py-2.5 rounded-xl text-center bg-muted text-muted-foreground">
              Out of Stock
            </div>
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
