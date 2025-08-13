import React from 'react';
import { LazyImage } from '@/components/Performance/LazyImage';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, ShoppingCart, Heart, Eye, CheckCircle, Calendar, Truck } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { toast } from '@/hooks/use-toast';
import { Link } from 'react-router-dom';
import { Product } from '@/types';

interface DigitalDenProductCardProps {
  product: Product;
}

const DigitalDenProductCard: React.FC<DigitalDenProductCardProps> = ({ product }) => {
  const { addItem } = useCart();

  const handleAddToCart = () => {
    addItem(product);
    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart.`,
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

  return (
    <Card className="group product-card-enhanced rounded-lg overflow-hidden shadow-sm">
      <CardContent className="p-0">
        <div className="relative product-image-container h-56 flex items-center justify-center">
          <LazyImage
            src={product.image || "/placeholder.svg"}
            alt={product.name}
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
          />
          
          {/* Enhanced Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {hasDiscount && (
              <Badge className="product-badge-premium text-destructive-foreground text-xs font-bold px-3 py-1.5 shadow-lg">
                -{discountPercent}%
              </Badge>
            )}
            {product.isNew && (
              <Badge className="bg-success text-success-foreground text-xs font-semibold px-3 py-1.5 shadow-lg">
                New
              </Badge>
            )}
            {product.isFeatured && (
              <Badge className="bg-info text-info-foreground text-xs font-semibold px-3 py-1.5 shadow-lg">
                Featured
              </Badge>
            )}
          </div>

          {/* Enhanced Quick Actions */}
          <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0">
            <Button size="icon" variant="secondary" className="h-9 w-9 bg-background/95 backdrop-blur-sm hover:bg-background shadow-lg border clean-border">
              <Heart className="h-4 w-4" />
            </Button>
            <Link to={`/product/${product.id}`}>
              <Button size="icon" variant="secondary" className="h-9 w-9 bg-background/95 backdrop-blur-sm hover:bg-background shadow-lg border clean-border">
                <Eye className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>

        <div className="p-5 space-y-3">
          {/* Brand and Fulfilled By */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">{product.brand}</span>
            <Badge variant="outline" className="text-xs text-primary border-primary/20 bg-primary/5 font-medium">
              Digital Den
            </Badge>
          </div>

          {/* Product Name */}
          <Link to={`/product/${product.id}`}>
            <h3 className="font-semibold text-base text-foreground hover:text-primary cursor-pointer leading-tight font-heading line-clamp-2 min-h-[3rem]">
              {product.name}
            </h3>
          </Link>

          {/* Rating */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <div className="flex items-center">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3.5 w-3.5 ${
                      i < Math.floor(product.rating)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-muted-foreground/30'
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs text-muted-foreground font-medium">
                ({product.reviews})
              </span>
            </div>
            <span className="text-xs text-muted-foreground font-medium">
              {product.rating}/5
            </span>
          </div>

          {/* Enhanced Price Display */}
          <div className="space-y-2">
            <div className="flex items-baseline gap-2">
              <p className="text-xl font-bold text-foreground">
                KSh {product.price.toLocaleString()}
              </p>
              {hasDiscount && (
                <p className="text-sm text-muted-foreground line-through">
                  KSh {product.originalPrice!.toLocaleString()}
                </p>
              )}
            </div>
            {hasDiscount && (
              <p className="text-sm text-success font-semibold">
                Save KSh {(product.originalPrice! - product.price).toLocaleString()}
              </p>
            )}
          </div>

          {/* Stock and Delivery Section */}
          <div className="space-y-2">
            {/* Stock Status */}
            {product.inStock ? (
              <div className="flex items-center gap-2 text-success">
                <CheckCircle className="h-4 w-4" />
                <span className="text-sm font-medium">In Stock</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-destructive">
                <span className="text-sm font-medium">Out of Stock</span>
              </div>
            )}

            {/* Delivery Info */}
            {product.inStock && (
              <div className="bg-success/5 border border-success/20 rounded-lg p-3 space-y-2">
                <div className="flex items-center gap-2 text-success">
                  <Truck className="h-4 w-4" />
                  <span className="text-sm font-semibold">FREE Delivery</span>
                </div>
                <div className="flex items-center gap-2 text-success/80">
                  <Calendar className="h-4 w-4" />
                  <span className="text-sm">Delivered by {deliveryString}</span>
                </div>
              </div>
            )}
          </div>

          {/* Enhanced Add to Cart Button */}
          <Button
            className="w-full py-3 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={handleAddToCart}
            disabled={!product.inStock}
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            {product.inStock ? 'Add to Cart' : 'Out of Stock'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default DigitalDenProductCard;