import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, ShoppingCart, Heart, CheckCircle, Scale, Package, Bell } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useCompare } from '@/context/CompareContext';
import { useStockNotifications } from '@/hooks/useStockNotifications';
import { toast } from '@/hooks/use-toast';
import { Link } from 'react-router-dom';
import { Product } from '@/types';
import { cn } from '@/lib/utils';

interface DigitalDenProductCardProps {
  product: Product;
}

const DigitalDenProductCard: React.FC<DigitalDenProductCardProps> = ({ product }) => {
  const { addItem } = useCart();
  const { addToCompare, isInCompare } = useCompare();
  const { subscribeToBackInStock } = useStockNotifications();
  const [imageError, setImageError] = useState(false);
  const [isSubscribing, setIsSubscribing] = useState(false);

  // Check if product has a valid image
  const hasValidImage = product.image && 
    product.image !== '/placeholder.svg' && 
    product.image.trim() !== '' &&
    !imageError;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Block out-of-stock - CartContext will show toast
    const success = addItem(product);
    if (success) {
      toast({
        title: "Added to cart",
        description: `${product.name} added to your cart.`,
      });
    }
  };

  const handleNotifyMe = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    setIsSubscribing(true);
    try {
      await subscribeToBackInStock(product.id, product.name);
    } finally {
      setIsSubscribing(false);
    }
  };

  const handleAddToCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCompare(product.id);
  };

  const handleImageError = () => {
    setImageError(true);
  };

  // Calculate delivery date (next day or 2 days)
  const deliveryDate = new Date();
  deliveryDate.setDate(deliveryDate.getDate() + (Math.random() > 0.5 ? 1 : 2));
  const deliveryString = deliveryDate.toLocaleDateString('en-US', { 
    weekday: 'short', 
    month: 'short', 
    day: 'numeric' 
  });

  const hasDiscount = product.originalPrice && product.originalPrice > product.price;
  const discountPercent = hasDiscount 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  // Generate random discount percentage for visual variety (5% to 25%)
  const randomDiscountPercent = Math.floor(Math.random() * 21) + 5;
  
  const simulatedOriginalPrice = !product.originalPrice && product.price > 8000 
    ? Math.round(product.price / (1 - randomDiscountPercent / 100))
    : product.originalPrice;
  const showDiscount = simulatedOriginalPrice && simulatedOriginalPrice > product.price;

  return (
    <Card className="group relative rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 bg-card border border-border/50">
      <CardContent className="p-0">
        {/* Image Container */}
        <Link to={`/product/${product.id}`} className="block">
          <div className="relative overflow-hidden">
            <div className="aspect-square flex items-center justify-center p-3 bg-muted/20">
              {hasValidImage ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-contain hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                  onError={handleImageError}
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
          </div>
        </Link>

        {/* Small Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {(hasDiscount || showDiscount) && (
            <Badge className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 shadow border-0">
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
        <div className="absolute top-2 right-2 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <Button 
            size="icon" 
            className="h-7 w-7 rounded-full bg-background/80 hover:bg-background border-0 text-muted-foreground hover:text-destructive shadow-sm"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            <Heart className="h-3.5 w-3.5" />
          </Button>
          <Button 
            size="icon" 
            className={cn(
              "h-7 w-7 rounded-full shadow-sm border-0",
              isInCompare(product.id)
                ? "bg-primary text-primary-foreground"
                : "bg-background/80 hover:bg-background text-muted-foreground hover:text-primary"
            )}
            onClick={handleAddToCompare}
            title={isInCompare(product.id) ? 'In compare list' : 'Add to compare'}
          >
            <Scale className="h-3.5 w-3.5" />
          </Button>
        </div>

        {/* Content Section */}
        <div className="p-3 space-y-2">
          {/* Product Title */}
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
            <span className="text-xs text-muted-foreground">
              ({product.reviews})
            </span>
          </div>

          {/* Price */}
          <div className="space-y-0.5">
            <p className="text-base font-bold text-foreground">
              KSh {product.price.toLocaleString()}
            </p>
            {(hasDiscount || showDiscount) && (
              <p className="text-xs text-muted-foreground line-through">
                KSh {(product.originalPrice || simulatedOriginalPrice)!.toLocaleString()}
              </p>
            )}
          </div>

          {/* Stock & Delivery */}
          <div className="flex items-center justify-between text-[10px]">
            <div className="flex items-center gap-1">
              {product.inStock ? (
                <>
                  <CheckCircle className="h-3 w-3 text-green-600" />
                  <span className="text-green-600 font-medium">In Stock</span>
                </>
              ) : (
                <span className="text-red-600 font-medium">Out of Stock</span>
              )}
            </div>
          </div>

          {/* Add to Cart / Notify Me Button */}
          {product.inStock ? (
            <Button
              className="w-full py-2 h-9 text-xs bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-lg transition-all duration-200"
              onClick={handleAddToCart}
            >
              <ShoppingCart className="h-3.5 w-3.5 mr-1.5" />
              Add to Cart
            </Button>
          ) : (
            <Button
              variant="secondary"
              className="w-full py-2 h-9 text-xs font-medium rounded-lg transition-all duration-200"
              onClick={handleNotifyMe}
              disabled={isSubscribing}
            >
              <Bell className="h-3.5 w-3.5 mr-1.5" />
              {isSubscribing ? 'Setting up...' : 'Notify When In Stock'}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default DigitalDenProductCard;
