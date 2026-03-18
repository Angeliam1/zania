import React, { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, ShoppingCart, Heart, CheckCircle, Scale, Package, Bell, Truck, Store } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useCompare } from '@/context/CompareContext';
import { useWishlist } from '@/hooks/useWishlist';
import { useAuth } from '@/context/AuthContext';
import { useStockNotifications } from '@/hooks/useStockNotifications';
import { toast } from '@/hooks/use-toast';
import { Link } from 'react-router-dom';
import { Product, ProductVariant } from '@/types';
import { cn } from '@/lib/utils';
import ProductQuickView from './ProductQuickView';

interface DigitalDenProductCardProps {
  product: Product;
}

const colorMap: Record<string, string> = {
  black: '#000000', white: '#FFFFFF', red: '#EF4444', blue: '#3B82F6',
  green: '#22C55E', yellow: '#EAB308', pink: '#EC4899', purple: '#A855F7',
  orange: '#F97316', gray: '#6B7280', grey: '#6B7280', silver: '#C0C0C0',
  gold: '#FFD700', brown: '#92400E', navy: '#1E3A5F', teal: '#14B8A6',
};

const getColorHex = (value: string): string | null => colorMap[value.toLowerCase().trim()] || null;

const DigitalDenProductCard: React.FC<DigitalDenProductCardProps> = ({ product }) => {
  const { addItem } = useCart();
  const { addToCompare, isInCompare } = useCompare();
  const { user } = useAuth();
  const { wishlistItems, addToWishlist, removeFromWishlist } = useWishlist();
  const { subscribeToBackInStock } = useStockNotifications();
  const [imageError, setImageError] = useState(false);
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  const variants = product.variants || [];
  const defaultVariant = variants.find(v => v.is_default) || variants[0];
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(defaultVariant || null);

  // Compute active price/stock/image based on selected variant
  const activePrice = selectedVariant?.price || product.price;
  const activeStock = selectedVariant ? selectedVariant.stock_quantity : (product.stockLevel ?? 0);
  const activeInStock = selectedVariant ? selectedVariant.stock_quantity > 0 : product.inStock;
  const activeImage = (selectedVariant?.image_url) || product.image;

  // Extract variant attribute groups (Color, RAM, Storage, etc.)
  const attributeGroups = useMemo(() => {
    if (variants.length === 0) return {};
    const groups: Record<string, string[]> = {};
    for (const v of variants) {
      for (const [key, value] of Object.entries(v.attributes)) {
        if (!groups[key]) groups[key] = [];
        if (!groups[key].includes(value)) groups[key].push(value);
      }
    }
    return groups;
  }, [variants]);

  const isWishlisted = wishlistItems.some(w => w.product_id === product.id);

  const hasValidImage = activeImage && activeImage !== '/placeholder.svg' && activeImage.trim() !== '' && !imageError;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Build a product snapshot with the selected variant's price/stock/image
    const cartProduct: Product = {
      ...product,
      id: selectedVariant ? `${product.id}__${selectedVariant.id}` : product.id,
      price: activePrice,
      image: activeImage || product.image,
      inStock: activeInStock,
      stockLevel: activeStock,
    };
    const success = addItem(cartProduct);
    if (success) {
      const variantLabel = selectedVariant
        ? ` (${Object.values(selectedVariant.attributes).join(', ')})`
        : '';
      toast({ title: "Added to cart", description: `${product.name}${variantLabel} added to your cart.` });
    }
  };

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast({ title: "Sign in required", description: "Please sign in to save items.", variant: "destructive" });
      return;
    }
    if (isWishlisted) {
      const item = wishlistItems.find(w => w.product_id === product.id);
      if (item) await removeFromWishlist(item.id);
    } else {
      await addToWishlist(product.id);
    }
  };

  const handleNotifyMe = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsSubscribing(true);
    try { await subscribeToBackInStock(product.id, product.name); } finally { setIsSubscribing(false); }
  };

  const handleAddToCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCompare(product.id);
  };

  const handleVariantSelect = (attrKey: string, attrValue: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Find the best matching variant
    const currentAttrs = selectedVariant?.attributes || {};
    const targetAttrs = { ...currentAttrs, [attrKey]: attrValue };
    const match = variants.find(v =>
      Object.entries(targetAttrs).every(([k, val]) => v.attributes[k] === val)
    ) || variants.find(v => v.attributes[attrKey] === attrValue);
    if (match) {
      setSelectedVariant(match);
      setImageError(false);
    }
  };

  const hasDiscount = product.originalPrice && product.originalPrice > activePrice;
  const discountPercent = hasDiscount
    ? Math.round(((product.originalPrice! - activePrice) / product.originalPrice!) * 100)
    : 0;

  const deliveryBadge = product.unit;

  return (
    <Card className="group relative rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 bg-card border border-border/50 hover:border-primary/20 h-full flex flex-col">
      <CardContent className="p-0 flex flex-col h-full">
        {/* Image */}
        <Link to={`/product/${product.id}`} className="block">
          <div className="relative overflow-hidden">
            <div className="aspect-square flex items-center justify-center p-3 bg-white">
              {hasValidImage ? (
                <img
                  src={activeImage!}
                  alt={product.name}
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                  onError={() => setImageError(true)}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-muted to-muted/50 rounded-lg">
                  <Package className="w-10 h-10 text-muted-foreground/40" />
                </div>
              )}
            </div>
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300" />
            {(deliveryBadge || product.freeShipping) && activeInStock && (
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-r from-amber-400 to-orange-400 text-foreground flex items-center justify-center gap-1 py-1">
                <Truck className="w-3 h-3" />
                <span className="text-[10px] font-bold">{deliveryBadge || 'Free Delivery'}</span>
              </div>
            )}
          </div>
        </Link>

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1 z-10">
          {hasDiscount && (
            <Badge className="bg-primary text-primary-foreground text-[10px] font-black px-1.5 py-0.5 shadow border-0">
              -{discountPercent}%
            </Badge>
          )}
          {product.isNew && (
            <Badge className="bg-emerald-500 text-white text-[10px] font-medium px-1.5 py-0.5 shadow border-0">
              New
            </Badge>
          )}
        </div>

        {/* Wishlist & Compare */}
        <div className="absolute top-2 right-2 flex flex-col gap-1 z-10">
          <Button
            size="icon"
            className={cn(
              "h-7 w-7 rounded-full shadow-sm border-0 transition-all duration-200",
              isWishlisted
                ? "bg-destructive/90 text-destructive-foreground hover:bg-destructive"
                : "bg-card/80 hover:bg-card text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100"
            )}
            onClick={handleToggleWishlist}
          >
            <Heart className={cn("h-3.5 w-3.5", isWishlisted && "fill-current")} />
          </Button>
          <Button
            size="icon"
            className={cn(
              "h-7 w-7 rounded-full shadow-sm border-0 opacity-0 group-hover:opacity-100 transition-all duration-200",
              isInCompare(product.id)
                ? "bg-primary text-primary-foreground"
                : "bg-card/80 hover:bg-card text-muted-foreground hover:text-primary"
            )}
            onClick={handleAddToCompare}
          >
            <Scale className="h-3.5 w-3.5" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-3 flex-1 flex flex-col">
          {/* Vendor / Seller info */}
          {product.vendorName && (
            <div className="flex items-center gap-1 mb-1">
              <Store className="h-3 w-3 text-muted-foreground" />
              <span className="text-[10px] text-muted-foreground truncate">
                {product.vendorName}
              </span>
              {product.vendorVerified && (
                <CheckCircle className="h-3 w-3 text-primary flex-shrink-0" />
              )}
            </div>
          )}
          <Link to={`/product/${product.id}`} className="block">
            <h3 className="font-medium text-sm text-foreground hover:text-primary cursor-pointer line-clamp-2 transition-colors duration-200 leading-tight mb-1.5">
              {product.name}
            </h3>
          </Link>

          {/* Rating */}
          <div className="flex items-center gap-1 mb-2">
            <div className="flex items-center">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className={`h-3 w-3 ${i < Math.floor(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/20'}`} />
              ))}
            </div>
            <span className="text-[10px] text-muted-foreground">({product.reviews})</span>
          </div>

          {/* Inline Variant Selectors */}
          {Object.keys(attributeGroups).length > 0 && (
            <div className="space-y-1.5 mb-2">
              {Object.entries(attributeGroups).map(([attrKey, values]) => {
                const isColor = attrKey.toLowerCase().includes('color') || attrKey.toLowerCase().includes('colour');
                const currentValue = selectedVariant?.attributes[attrKey];
                
                return (
                  <div key={attrKey}>
                    <span className="text-[10px] text-muted-foreground font-medium capitalize">{attrKey}: <span className="text-foreground">{currentValue}</span></span>
                    <div className="flex flex-wrap gap-1 mt-0.5">
                      {isColor ? (
                        // Color swatches
                        values.map(val => {
                          const hex = getColorHex(val);
                          const isSelected = currentValue === val;
                          const variantForColor = variants.find(v => v.attributes[attrKey] === val);
                          const available = variantForColor ? variantForColor.stock_quantity > 0 : true;
                          return (
                            <button
                              key={val}
                              onClick={(e) => handleVariantSelect(attrKey, val, e)}
                              disabled={!available}
                              className={cn(
                                "w-6 h-6 rounded-full border-2 transition-all duration-150 flex-shrink-0",
                                isSelected ? "border-primary ring-1 ring-primary/30 scale-110" : "border-border hover:border-primary/50",
                                !available && "opacity-30 cursor-not-allowed"
                              )}
                              title={val}
                            >
                              {hex ? (
                                <div className="w-full h-full rounded-full" style={{ backgroundColor: hex }} />
                              ) : (
                                <div className="w-full h-full rounded-full bg-muted flex items-center justify-center">
                                  <span className="text-[7px] font-bold text-muted-foreground">{val.slice(0, 2)}</span>
                                </div>
                              )}
                            </button>
                          );
                        })
                      ) : (
                        // Pill selectors for RAM, Storage, Size etc.
                        values.map(val => {
                          const isSelected = currentValue === val;
                          const variantForVal = variants.find(v => v.attributes[attrKey] === val);
                          const available = variantForVal ? variantForVal.stock_quantity > 0 : true;
                          return (
                            <button
                              key={val}
                              onClick={(e) => handleVariantSelect(attrKey, val, e)}
                              disabled={!available}
                              className={cn(
                                "text-[10px] px-2 py-0.5 rounded-md border transition-all duration-150",
                                isSelected
                                  ? "bg-primary text-primary-foreground border-primary font-semibold"
                                  : "bg-card text-foreground border-border hover:border-primary/50",
                                !available && "opacity-30 cursor-not-allowed line-through"
                              )}
                            >
                              {val}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Price */}
          <div className="mt-auto space-y-1">
            <p className="text-base font-black text-foreground">
              KSh {activePrice.toLocaleString()}
            </p>
            {hasDiscount && (
              <div className="flex items-center gap-2">
                <p className="text-xs text-muted-foreground line-through">
                  KSh {product.originalPrice!.toLocaleString()}
                </p>
                <span className="text-[10px] text-emerald-600 font-semibold">
                  Save KSh {(product.originalPrice! - activePrice).toLocaleString()}
                </span>
              </div>
            )}
          </div>

          {/* Stock Status */}
          <div className="flex items-center gap-1 text-[10px] mt-1.5 mb-2">
            {activeInStock ? (
              <>
                <CheckCircle className="h-3 w-3 text-emerald-600" />
                <span className="text-emerald-600 font-medium">In Stock</span>
                {activeStock > 0 && activeStock < 10 && (
                  <span className="text-amber-600 font-medium ml-1">· Only {activeStock} left</span>
                )}
              </>
            ) : (
              <span className="text-destructive font-medium">Out of Stock</span>
            )}
          </div>

          {/* Add to Cart / Notify */}
          {activeInStock ? (
            <Button
              className="w-full h-9 text-xs bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl shadow-sm"
              onClick={handleAddToCart}
            >
              <ShoppingCart className="h-3.5 w-3.5 mr-1.5" />
              Add to Cart
            </Button>
          ) : (
            <Button
              variant="secondary"
              className="w-full h-9 text-xs font-semibold rounded-xl"
              onClick={handleNotifyMe}
              disabled={isSubscribing}
            >
              <Bell className="h-3.5 w-3.5 mr-1.5" />
              {isSubscribing ? 'Setting up...' : 'Notify Me'}
            </Button>
          )}
        </div>
      </CardContent>
      <ProductQuickView product={product} open={quickViewOpen} onOpenChange={setQuickViewOpen} />
    </Card>
  );
};

export default DigitalDenProductCard;
