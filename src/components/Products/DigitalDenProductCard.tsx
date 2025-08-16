import React, { useState } from 'react';
import { LazyImage } from '@/components/Performance/LazyImage';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { QuantitySelector } from '@/components/ui/quantity-selector';
import { Star, ShoppingCart, Heart, CheckCircle } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { toast } from '@/hooks/use-toast';
import { Link } from 'react-router-dom';
import { Product } from '@/types';
import { useIsMobile } from '@/hooks/use-mobile';

interface DigitalDenProductCardProps {
  product: Product;
}

const DigitalDenProductCard: React.FC<DigitalDenProductCardProps> = ({ product }) => {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const isMobile = useIsMobile();

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addItem(product);
    }
    toast({
      title: "Added to cart",
      description: `${quantity} ${product.name}${quantity > 1 ? 's' : ''} added to your cart.`,
    });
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

  // Add some realistic discount for demo purposes if price is high
  const simulatedOriginalPrice = !product.originalPrice && product.price > 8000 
    ? product.price + Math.floor(product.price * 0.1) 
    : product.originalPrice;
  const showDiscount = simulatedOriginalPrice && simulatedOriginalPrice > product.price;

  return (
    <Card className={`group relative rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 bg-card border border-border/50 ${isMobile ? 'min-h-0' : ''}`}>
      <CardContent className="p-0">
        {/* Image Container */}
        <Link to={`/product/${product.id}`} className="block">
          <div className="relative overflow-hidden">
            <div className={`aspect-square flex items-center justify-center ${isMobile ? 'p-2' : 'p-4'} bg-muted/20`}>
              {product.image && product.image !== '/placeholder.svg' ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-contain hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    e.currentTarget.src = '/placeholder.svg';
                  }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-muted rounded-lg">
                  <div className="text-2xl opacity-50">📦</div>
                </div>
              )}
            </div>
          </div>
        </Link>

        {/* Single Most Important Badge Only */}
        <div className="absolute top-2 left-2">
          {(hasDiscount || showDiscount) ? (
            <Badge className="bg-red-500 text-white text-xs font-bold px-2 py-1 shadow-md border-0">
              -{discountPercent || Math.round(((simulatedOriginalPrice! - product.price) / simulatedOriginalPrice!) * 100)}%
            </Badge>
          ) : product.isNew ? (
            <Badge className="bg-green-500 text-white text-xs font-semibold px-2 py-1 shadow-md border-0">
              New
            </Badge>
          ) : null}
        </div>

        {/* Compact Content Section */}
        <div className={`${isMobile ? 'p-2 space-y-1.5' : 'p-4 space-y-3'}`}>
          {/* Brand and Wishlist */}
          <div className="flex items-center justify-between">
            <span className={`${isMobile ? 'text-xs' : 'text-xs'} text-muted-foreground font-medium`}>
              {product.brand}
            </span>
            <Button 
              size="icon" 
              className={`${isMobile ? 'h-6 w-6' : 'h-7 w-7'} rounded-lg bg-background hover:bg-muted border text-gray-600 hover:text-red-500 ${isMobile ? '' : 'opacity-0 group-hover:opacity-100'} transition-opacity duration-300`}
              onClick={(e) => e.stopPropagation()}
            >
              <Heart className={`${isMobile ? 'h-3 w-3' : 'h-3 w-3'}`} />
            </Button>
          </div>

          {/* Product Title */}
          <Link to={`/product/${product.id}`} className="block">
            <h3 className={`font-semibold ${isMobile ? 'text-xs leading-tight' : 'text-sm'} text-foreground hover:text-primary cursor-pointer line-clamp-2 transition-colors duration-200`}>
              {product.name}
            </h3>
          </Link>

          {/* Rating and Price Row */}
          <div className="space-y-1">
            {/* Compact Rating */}
            <div className="flex items-center gap-1">
              <div className="flex items-center">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`${isMobile ? 'h-2.5 w-2.5' : 'h-3 w-3'} ${
                      i < Math.floor(product.rating)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-muted-foreground/30'
                    }`}
                  />
                ))}
              </div>
              <span className={`${isMobile ? 'text-xs' : 'text-xs'} font-medium text-foreground`}>
                {product.rating}
              </span>
              {!isMobile && (
                <span className="text-xs text-muted-foreground">
                  ({product.reviews})
                </span>
              )}
            </div>

            {/* Price and Stock Status Row */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <p className={`${isMobile ? 'text-sm' : 'text-base'} font-bold text-foreground`}>
                  KSh {product.price.toLocaleString()}
                </p>
                {(hasDiscount || showDiscount) && (
                  <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-muted-foreground line-through`}>
                    KSh {(product.originalPrice || simulatedOriginalPrice)!.toLocaleString()}
                  </p>
                )}
              </div>
              
              {/* Stock and Shipping Status */}
              <div className="flex items-center gap-1">
                {product.inStock ? (
                  <CheckCircle className={`${isMobile ? 'h-3 w-3' : 'h-3 w-3'} text-green-600`} />
                ) : (
                  <span className={`${isMobile ? 'text-xs' : 'text-xs'} font-medium text-red-600`}>OOS</span>
                )}
                {product.freeShipping && product.inStock && (
                  <span className={`${isMobile ? 'text-xs' : 'text-xs'} text-blue-600`}>🚚</span>
                )}
              </div>
            </div>
          </div>

          {/* Add to Cart Button */}
          <Button
            className={`w-full ${isMobile ? 'py-1.5 text-xs' : 'py-2 text-sm'} bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-lg transition-all duration-200 disabled:opacity-50`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleAddToCart();
            }}
            disabled={!product.inStock}
          >
            <ShoppingCart className={`${isMobile ? 'h-3 w-3' : 'h-4 w-4'} mr-1`} />
            {product.inStock ? 'Add to Cart' : 'Out of Stock'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default DigitalDenProductCard;