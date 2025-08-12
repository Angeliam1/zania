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
    <Card className="group hover:shadow-lg transition-all duration-300 border border-gray-200 bg-white overflow-hidden">
      <CardContent className="p-0">
        <div className="relative bg-white">
          <LazyImage
            src={product.image}
            alt={product.name}
            className="w-full h-48 object-cover"
          />
          
          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {hasDiscount && (
              <Badge className="bg-orange-500 hover:bg-orange-500 text-white text-xs px-2 py-1">
                -{discountPercent}%
              </Badge>
            )}
            {product.isNew && (
              <Badge className="bg-green-600 hover:bg-green-600 text-white text-xs px-2 py-1">New</Badge>
            )}
          </div>

          {/* Quick Actions */}
          <div className="absolute top-2 right-2 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button size="icon" variant="secondary" className="h-8 w-8 bg-white/90 hover:bg-white shadow-sm">
              <Heart className="h-4 w-4" />
            </Button>
            <Link to={`/product/${product.id}`}>
              <Button size="icon" variant="secondary" className="h-8 w-8 bg-white/90 hover:bg-white shadow-sm">
                <Eye className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>

        <div className="p-3 space-y-2">
          {/* Brand and Fulfilled By */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500 font-medium">{product.brand}</span>
            <Badge variant="outline" className="text-xs text-blue-600 border-blue-200 bg-blue-50">
              Fulfilled by Digital Den
            </Badge>
          </div>

          {/* Product Name */}
          <Link to={`/product/${product.id}`}>
            <h3 className="font-medium text-sm line-clamp-2 hover:text-primary cursor-pointer text-gray-900 leading-tight">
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
                      : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
            <span className="text-xs text-gray-500">
              ({product.reviews})
            </span>
          </div>

          {/* Price */}
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <p className="text-lg font-bold text-gray-900">
                KSh {product.price.toLocaleString()}
              </p>
              {hasDiscount && (
                <p className="text-sm text-gray-500 line-through">
                  KSh {product.originalPrice!.toLocaleString()}
                </p>
              )}
            </div>
            {hasDiscount && (
              <p className="text-xs text-green-600 font-medium">
                You save KSh {(product.originalPrice! - product.price).toLocaleString()}
              </p>
            )}
          </div>

          {/* Stock Status */}
          {product.inStock && (
            <div className="flex items-center gap-1 text-green-600">
              <CheckCircle className="h-3 w-3" />
              <span className="text-xs font-medium">In Stock</span>
            </div>
          )}

          {/* Delivery Info */}
          {product.inStock && (
            <div className="bg-green-50 rounded p-2 space-y-1">
              <div className="flex items-center gap-1 text-green-700">
                <Truck className="h-3 w-3" />
                <span className="text-xs font-medium">FREE Delivery</span>
              </div>
              <div className="flex items-center gap-1 text-green-600">
                <Calendar className="h-3 w-3" />
                <span className="text-xs">Delivered by {deliveryString}</span>
              </div>
            </div>
          )}

          {/* Add to Cart */}
          <Button
            className="w-full text-sm py-2 bg-primary hover:bg-primary/90"
            onClick={handleAddToCart}
            disabled={!product.inStock}
          >
            <ShoppingCart className="h-4 w-4 mr-1" />
            {product.inStock ? 'Add to Cart' : 'Out of Stock'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default DigitalDenProductCard;