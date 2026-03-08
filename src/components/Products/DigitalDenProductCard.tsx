import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, ShoppingCart, Heart, CheckCircle, Scale, Package, Bell, Eye } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useCompare } from '@/context/CompareContext';
import { useWishlist } from '@/hooks/useWishlist';
import { useAuth } from '@/context/AuthContext';
import { useStockNotifications } from '@/hooks/useStockNotifications';
import { toast } from '@/hooks/use-toast';
import { Link } from 'react-router-dom';
import { Product } from '@/types';
import { cn } from '@/lib/utils';
import ProductQuickView from './ProductQuickView';

interface DigitalDenProductCardProps {
  product: Product;
}

const DigitalDenProductCard: React.FC<DigitalDenProductCardProps> = ({ product }) => {
  const { addItem } = useCart();
  const { addToCompare, isInCompare } = useCompare();
  const { user } = useAuth();
  const { wishlistItems, addToWishlist, removeFromWishlist } = useWishlist();
  const { subscribeToBackInStock } = useStockNotifications();
  const [imageError, setImageError] = useState(false);
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  const isWishlisted = wishlistItems.some(w => w.product_id === product.id);

  const hasValidImage = product.image && 
    product.image !== '/placeholder.svg' && 
    product.image.trim() !== '' &&
    !imageError;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const success = addItem(product);
    if (success) {
      toast({ title: "Added to cart", description: `${product.name} added to your cart.` });
    }
  };

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast({ title: "Sign in required", description: "Please sign in to save items to your wishlist.", variant: "destructive" });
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

  const hasDiscount = product.originalPrice && product.originalPrice > product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const randomDiscountPercent = Math.floor(Math.random() * 21) + 5;
  const simulatedOriginalPrice = !product.originalPrice && product.price > 8000 
    ? Math.round(product.price / (1 - randomDiscountPercent / 100))
    : product.originalPrice;
  const showDiscount = simulatedOriginalPrice && simulatedOriginalPrice > product.price;

  return (
    <Card className="group relative rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 bg-card border border-border/50 hover:border-primary/20">
      <CardContent className="p-0">
        {/* Image */}
        <Link to={`/product/${product.id}`} className="block">
          <div className="relative overflow-hidden">
            <div className="aspect-square flex items-center justify-center p-3 bg-muted/20">
              {hasValidImage ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500"
                  loading="lazy"
                  onError={() => setImageError(true)}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-muted to-muted/50 rounded-lg">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-1">
                    <Package className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <span className="text-[10px] text-muted-foreground">No image</span>
                </div>
              )}
            </div>

            {/* Quick Actions Overlay */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
              <div className="flex gap-1.5">
                {product.inStock && (
                  <Button
                    size="sm"
                    className="flex-1 h-8 text-xs bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-lg"
                    onClick={handleAddToCart}
                  >
                    <ShoppingCart className="h-3.5 w-3.5 mr-1" />
                    Add
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="secondary"
                  className="h-8 px-2.5 text-xs rounded-lg"
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); setQuickViewOpen(true); }}
                >
                  <Eye className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>
        </Link>

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {(hasDiscount || showDiscount) && (
            <Badge className="bg-destructive text-destructive-foreground text-[10px] font-bold px-1.5 py-0.5 shadow border-0">
              -{discountPercent || randomDiscountPercent}%
            </Badge>
          )}
          {product.isNew && (
            <Badge className="bg-green-500 text-white text-[10px] font-medium px-1.5 py-0.5 shadow border-0">
              New
            </Badge>
          )}
          {product.freeShipping && product.inStock && (
            <Badge className="bg-blue-500 text-white text-[10px] font-medium px-1.5 py-0.5 shadow border-0">
              Free Ship
            </Badge>
          )}
        </div>

        {/* Action Buttons */}
        <div className="absolute top-2 right-2 flex flex-col gap-1">
          <Button 
            size="icon" 
            className={cn(
              "h-7 w-7 rounded-full shadow-sm border-0 transition-all duration-200",
              isWishlisted
                ? "bg-destructive/90 text-destructive-foreground hover:bg-destructive"
                : "bg-background/80 hover:bg-background text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100"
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
                : "bg-background/80 hover:bg-background text-muted-foreground hover:text-primary"
            )}
            onClick={handleAddToCompare}
          >
            <Scale className="h-3.5 w-3.5" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-3 space-y-2">
          <Link to={`/product/${product.id}`} className="block">
            <h3 className="font-medium text-sm text-foreground hover:text-primary cursor-pointer line-clamp-2 transition-colors duration-200 leading-tight">
              {product.name}
            </h3>
          </Link>

          {/* Rating */}
          <div className="flex items-center gap-1">
            <div className="flex items-center">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-3 w-3 ${
                    i < Math.floor(product.rating)
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-muted-foreground/30'
                  }`}
                />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">({product.reviews})</span>
          </div>

          {/* Price */}
          <div className="space-y-0.5">
            <p className="text-base font-bold text-foreground">
              KSh {product.price.toLocaleString()}
            </p>
            {(hasDiscount || showDiscount) && (
              <div className="flex items-center gap-2">
                <p className="text-xs text-muted-foreground line-through">
                  KSh {(product.originalPrice || simulatedOriginalPrice)!.toLocaleString()}
                </p>
                {hasDiscount && (
                  <span className="text-[10px] text-green-600 font-semibold">
                    Save KSh {(product.originalPrice! - product.price).toLocaleString()}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Stock */}
          <div className="flex items-center gap-1 text-[10px]">
            {product.inStock ? (
              <>
                <CheckCircle className="h-3 w-3 text-green-600" />
                <span className="text-green-600 font-medium">In Stock</span>
              </>
            ) : (
              <span className="text-destructive font-medium">Out of Stock</span>
            )}
          </div>

          {/* Add to Cart / Notify */}
          <div className="md:hidden">
            {product.inStock ? (
              <Button
                className="w-full py-2 h-9 text-xs bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-lg"
                onClick={handleAddToCart}
              >
                <ShoppingCart className="h-3.5 w-3.5 mr-1.5" />
                Add to Cart
              </Button>
            ) : (
              <Button
                variant="secondary"
                className="w-full py-2 h-9 text-xs font-medium rounded-lg"
                onClick={handleNotifyMe}
                disabled={isSubscribing}
              >
                <Bell className="h-3.5 w-3.5 mr-1.5" />
                {isSubscribing ? 'Setting up...' : 'Notify Me'}
              </Button>
            )}
          </div>

          {/* Desktop: show button always (no hover overlay on touch) */}
          <div className="hidden md:block">
            {!product.inStock && (
              <Button
                variant="secondary"
                className="w-full py-2 h-9 text-xs font-medium rounded-lg"
                onClick={handleNotifyMe}
                disabled={isSubscribing}
              >
                <Bell className="h-3.5 w-3.5 mr-1.5" />
                {isSubscribing ? 'Setting up...' : 'Notify Me'}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
      <ProductQuickView product={product} open={quickViewOpen} onOpenChange={setQuickViewOpen} />
    </Card>
  );
};

export default DigitalDenProductCard;
