import React, { useState } from 'react';
import { LazyImage } from '@/components/Performance/LazyImage';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { QuantitySelector } from '@/components/ui/quantity-selector';
import { Star, ShoppingCart, Heart, Eye, Package, CheckCircle, Truck, Calendar } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { toast } from '@/hooks/use-toast';
import { Link } from 'react-router-dom';
import { Product } from '@/types';

interface EnhancedProductCardProps {
  product: Product;
  showDeliveryInfo?: boolean;
  showFulfilledBy?: boolean;
}

const EnhancedProductCard: React.FC<EnhancedProductCardProps> = ({ 
  product, 
  showDeliveryInfo = true,
  showFulfilledBy = true 
}) => {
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

  // Calculate delivery date (2-3 days from now)
  const deliveryDate = new Date();
  deliveryDate.setDate(deliveryDate.getDate() + 2);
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
    <Card className="group hover:shadow-xl transition-all duration-300 card-hover overflow-hidden">
      <CardContent className="p-0">
        <div className="relative">
          <LazyImage
            src={product.image}
            alt={product.name}
            className="w-full h-48 object-cover"
          />
          
          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {product.isNew && (
              <Badge className="bg-green-600 hover:bg-green-600">New</Badge>
            )}
            {hasDiscount && (
              <Badge variant="destructive">
                -{discountPercent}% OFF
              </Badge>
            )}
            {product.featured && (
              <Badge className="bg-yellow-600 hover:bg-yellow-600">Featured</Badge>
            )}
          </div>

          {/* Quick Actions */}
          <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button size="icon" variant="secondary" className="h-8 w-8 shadow-lg">
              <Heart className="h-4 w-4" />
            </Button>
            <Link to={`/product/${product.id}`}>
              <Button size="icon" variant="secondary" className="h-8 w-8 shadow-lg">
                <Eye className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          {/* Stock Status */}
          <div className="absolute bottom-3 left-3">
            {product.inStock ? (
              <Badge variant="secondary" className="bg-green-100 text-green-800 shadow-sm">
                <CheckCircle className="h-3 w-3 mr-1" />
                In Stock
              </Badge>
            ) : (
              <Badge variant="secondary" className="bg-red-100 text-red-800 shadow-sm">
                <Package className="h-3 w-3 mr-1" />
                Out of Stock
              </Badge>
            )}
          </div>
        </div>

        <div className="p-4 space-y-3">
          {/* Fulfilled By Badge */}
          {showFulfilledBy && (
            <div className="flex items-center justify-between">
              <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                Fulfilled by Digital Den
              </Badge>
              {product.freeShipping && (
                <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                  Free Shipping
                </Badge>
              )}
            </div>
          )}

          {/* Product Info */}
          <div>
            <p className="text-sm text-muted-foreground font-medium">{product.brand}</p>
            <Link to={`/product/${product.id}`}>
              <h3 className="font-semibold line-clamp-2 hover:text-primary cursor-pointer leading-tight">
                {product.name}
              </h3>
            </Link>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-2">
            <div className="flex items-center">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${
                    i < Math.floor(product.rating)
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
            <span className="text-sm text-muted-foreground">
              {product.rating} ({product.reviews})
            </span>
          </div>

          {/* Price */}
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <p className="text-xl font-bold text-primary">
                KSh {product.price.toLocaleString()}
              </p>
              {hasDiscount && (
                <p className="text-sm text-muted-foreground line-through">
                  KSh {product.originalPrice!.toLocaleString()}
                </p>
              )}
            </div>
            {hasDiscount && (
              <p className="text-sm text-green-600 font-medium">
                You save KSh {(product.originalPrice! - product.price).toLocaleString()}!
              </p>
            )}
          </div>

          {/* Delivery Information */}
          {showDeliveryInfo && product.inStock && (
            <div className="bg-gray-50 rounded-lg p-3 space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <Truck className="h-4 w-4 text-green-600" />
                <span className="text-green-700 font-medium">
                  FREE Delivery
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>Delivered by {deliveryString}</span>
              </div>
            </div>
          )}

          {/* Quantity Selector and Add to Cart */}
          <div className="space-y-3">
            {product.inStock && (
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Quantity:</span>
                <QuantitySelector
                  quantity={quantity}
                  onQuantityChange={setQuantity}
                  className="border-muted"
                />
              </div>
            )}
            
            <Button
              className="w-full"
              onClick={handleAddToCart}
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

export default EnhancedProductCard;