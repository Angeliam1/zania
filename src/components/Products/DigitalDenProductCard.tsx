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

  // Generate random discount percentage for visual variety (5% to 25%)
  const randomDiscountPercent = Math.floor(Math.random() * 21) + 5; // 5-25%
  
  // Add some realistic discount for demo purposes if price is high
  const simulatedOriginalPrice = !product.originalPrice && product.price > 8000 
    ? Math.round(product.price / (1 - randomDiscountPercent / 100)) // Calculate original price based on random discount
    : product.originalPrice;
  const showDiscount = simulatedOriginalPrice && simulatedOriginalPrice > product.price;

  return (
    <Card className="group relative rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 bg-card border border-border/50">
      <CardContent className="p-0">
        {/* Image Container */}
        <Link to={`/product/${product.id}`} className="block">
          <div className="relative overflow-hidden">
            <div className="aspect-square flex items-center justify-center p-4 bg-muted/20">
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

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {(hasDiscount || showDiscount) && (
            <Badge className="bg-red-500 text-white text-xs font-bold px-2 py-1 shadow-md border-0">
              -{discountPercent || randomDiscountPercent}%
            </Badge>
          )}
          {product.isNew && (
            <Badge className="bg-green-500 text-white text-xs font-semibold px-2 py-1 shadow-md border-0">
              New
            </Badge>
          )}
          {product.freeShipping && product.inStock && (
            <Badge className="bg-blue-500 text-white text-xs font-semibold px-2 py-1 shadow-md border-0">
              Free Shipping
            </Badge>
          )}
        </div>

        {/* Content Section */}
        <div className="p-4 space-y-3">
          {/* Brand and Wishlist */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground font-medium">
              {product.brand}
            </span>
            <Button 
              size="icon" 
              className="h-7 w-7 rounded-lg bg-background hover:bg-muted border text-gray-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              onClick={(e) => e.stopPropagation()}
            >
              <Heart className="h-3 w-3" />
            </Button>
          </div>

          {/* Product Title */}
          <Link to={`/product/${product.id}`} className="block">
            <h3 className="font-semibold text-sm text-foreground hover:text-primary cursor-pointer line-clamp-2 transition-colors duration-200">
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
            <span className="text-xs font-medium text-foreground">
              {product.rating}
            </span>
            <span className="text-xs text-muted-foreground">
              ({product.reviews})
            </span>
          </div>

          {/* Price */}
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <p className="text-base font-bold text-foreground">
                KSh {product.price.toLocaleString()}
              </p>
              {(hasDiscount || showDiscount) && (
                <p className="text-sm text-muted-foreground line-through">
                  KSh {(product.originalPrice || simulatedOriginalPrice)!.toLocaleString()}
                </p>
              )}
            </div>
          </div>

          {/* Stock Status */}
          <div className="flex items-center justify-between text-xs">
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
            {product.inStock && (
              <span className="text-muted-foreground">
                Delivery by {deliveryString}
              </span>
            )}
          </div>

          {/* Quantity and Add to Cart */}
          <div className="space-y-2">
            {product.inStock && (
              <div className="flex items-center justify-center">
                <QuantitySelector
                  quantity={quantity}
                  onQuantityChange={setQuantity}
                  min={1}
                  max={99}
                />
              </div>
            )}
            
            <Button
              className="w-full py-2 text-sm bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-lg transition-all duration-200 disabled:opacity-50"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleAddToCart();
              }}
              disabled={!product.inStock}
            >
              <ShoppingCart className="h-4 w-4 mr-2" />
              {product.inStock ? 'Add to Cart' : 'Out of Stock'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default DigitalDenProductCard;