import React, { useState } from 'react';
import { LazyImage } from '@/components/Performance/LazyImage';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { QuantitySelector } from '@/components/ui/quantity-selector';
import { Star, ShoppingCart, Heart, Eye, CheckCircle, Calendar, Truck } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { toast } from '@/hooks/use-toast';
import { Link } from 'react-router-dom';
import { Product } from '@/types';
import ShareButton from '@/components/ShareButton';

interface DigitalDenProductCardProps {
  product: Product;
}

const DigitalDenProductCard: React.FC<DigitalDenProductCardProps> = ({ product }) => {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);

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
    <Card className="group relative rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 bg-gradient-to-b from-card to-card/95 border-0 hover:border hover:border-primary/20">
      {/* Animated Background Glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      <CardContent className="p-0 relative z-10">
        {/* Enhanced Image Container */}
        <Link to={`/product/${product.id}`} className="block">
          <div className="relative overflow-hidden rounded-t-2xl bg-gradient-to-br from-muted/30 to-muted/10">
            <div className="aspect-square flex items-center justify-center p-6 group-hover:p-4 transition-all duration-300">
              {product.image && product.image !== '/placeholder.svg' ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500 filter group-hover:brightness-110"
                  onError={(e) => {
                    e.currentTarget.src = '/placeholder.svg';
                  }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-muted to-muted/50 rounded-lg">
                  <div className="text-4xl opacity-50">📦</div>
                </div>
              )}
            </div>
          </div>
        </Link>

        {/* Premium Floating Badges */}
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          {(hasDiscount || showDiscount) && (
            <Badge className="bg-gradient-to-r from-red-500 to-red-600 text-white text-xs font-bold px-3 py-1.5 shadow-xl border-0 animate-pulse">
              -{discountPercent || Math.round(((simulatedOriginalPrice! - product.price) / simulatedOriginalPrice!) * 100)}% OFF
            </Badge>
          )}
          {product.isNew && (
            <Badge className="bg-gradient-to-r from-green-500 to-emerald-600 text-white text-xs font-semibold px-3 py-1.5 shadow-xl border-0">
              ✨ New
            </Badge>
          )}
          {product.isFeatured && (
            <Badge className="bg-gradient-to-r from-purple-500 to-purple-600 text-white text-xs font-semibold px-3 py-1.5 shadow-xl border-0">
              🔥 Hot
            </Badge>
          )}
          {product.freeShipping && (
            <Badge className="bg-gradient-to-r from-blue-500 to-blue-600 text-white text-xs font-semibold px-3 py-1.5 shadow-xl border-0">
              🚚 Free Ship
            </Badge>
          )}
        </div>

        {/* Floating Action Buttons */}
        <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-4 group-hover:translate-x-0">
          <Button 
            size="icon" 
            className="h-10 w-10 rounded-xl bg-white/90 backdrop-blur-md hover:bg-white shadow-lg border-0 text-gray-600 hover:text-red-500 hover:scale-110 transition-all duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <Heart className="h-4 w-4" />
          </Button>
          <ShareButton
            title={product.name}
            url={`${window.location.origin}/product/${product.id}`}
            description={`Check out this amazing ${product.name} at a great price!`}
            image={product.image}
            variant="outline"
            size="icon"
            className="h-10 w-10 rounded-xl bg-white/90 backdrop-blur-md hover:bg-white shadow-lg border-0 text-gray-600 hover:text-primary hover:scale-110 transition-all duration-200"
          />
        </div>

        {/* Enhanced Content Section */}
        <div className="p-6 space-y-4">
          {/* Brand and Store Badge */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground font-bold uppercase tracking-widest">
              {product.brand}
            </span>
            <Badge className="text-xs bg-primary/10 text-primary border-primary/20 font-medium px-2 py-1">
              Digital Den ✓
            </Badge>
          </div>

          {/* Product Title with Link */}
          <Link to={`/product/${product.id}`} className="block">
            <h3 className="font-bold text-lg text-foreground hover:text-primary cursor-pointer leading-snug line-clamp-2 min-h-[3.5rem] transition-colors duration-200 group-hover:text-primary">
              {product.name}
            </h3>
          </Link>

          {/* Enhanced Rating Display */}
          <div className="flex items-center justify-between bg-muted/30 rounded-lg p-3">
            <div className="flex items-center gap-2">
              <div className="flex items-center">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.floor(product.rating)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-muted-foreground/30'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-semibold text-foreground">
                {product.rating}
              </span>
            </div>
            <span className="text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded-full">
              {product.reviews} reviews
            </span>
          </div>

          {/* Premium Price Display */}
          <div className="space-y-2">
            <div className="flex items-baseline gap-3">
              <p className="text-2xl font-black text-foreground">
                KSh {product.price.toLocaleString()}
              </p>
              {(hasDiscount || showDiscount) && (
                <p className="text-lg text-muted-foreground line-through">
                  KSh {(product.originalPrice || simulatedOriginalPrice)!.toLocaleString()}
                </p>
              )}
            </div>
            {(hasDiscount || showDiscount) && (
              <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-2">
                <p className="text-sm text-green-600 font-bold">
                  💰 Save KSh {((product.originalPrice || simulatedOriginalPrice)! - product.price).toLocaleString()}
                </p>
              </div>
            )}
          </div>

          {/* Stock Status */}
          <div className="space-y-3">
            {product.inStock ? (
              <div className="flex items-center gap-2 text-green-600 bg-green-500/10 rounded-lg p-3 border border-green-500/20">
                <CheckCircle className="h-5 w-5" />
                <span className="text-sm font-bold">✅ In Stock - Ready to Ship</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-red-600 bg-red-500/10 rounded-lg p-3 border border-red-500/20">
                <span className="text-sm font-bold">❌ Out of Stock</span>
              </div>
            )}

            {/* Premium Delivery Section */}
            {product.inStock && (
              <div className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/20 rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-blue-600">
                  <Truck className="h-5 w-5" />
                  <span className="text-sm font-bold">🚚 FREE Express Delivery</span>
                </div>
                <div className="flex items-center gap-2 text-blue-600/80">
                  <Calendar className="h-4 w-4" />
                  <span className="text-sm">📅 Arrives by {deliveryString}</span>
                </div>
              </div>
            )}
          </div>

          {/* Quantity Selector and Premium CTA Button */}
          <div className="space-y-4">
            {product.inStock && (
              <div className="flex items-center justify-between bg-muted/30 rounded-lg p-3">
                <span className="text-sm font-bold text-foreground">Quantity:</span>
                <QuantitySelector
                  quantity={quantity}
                  onQuantityChange={setQuantity}
                  className="border-primary/20 bg-background"
                />
              </div>
            )}
            
            <Button
              className="w-full py-4 bg-gradient-to-r from-primary via-primary to-primary/90 hover:from-primary/90 hover:via-primary hover:to-primary text-primary-foreground font-bold text-base rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group-hover:scale-105 border-0"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleAddToCart();
              }}
              disabled={!product.inStock}
            >
              <ShoppingCart className="h-5 w-5 mr-2" />
              {product.inStock ? '🛒 Add to Cart' : '❌ Out of Stock'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default DigitalDenProductCard;