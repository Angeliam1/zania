import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { QuantitySelector } from '@/components/ui/quantity-selector';
import { Star, ShoppingCart, Heart, Package } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Product } from '@/types';
import { useCart } from '@/context/CartContext';
import { toast } from '@/hooks/use-toast';

interface CleanProductCardProps {
  product: Product;
  className?: string;
}

const CleanProductCard: React.FC<CleanProductCardProps> = ({ product, className = '' }) => {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [imageError, setImageError] = useState(false);

  // Check if product has a valid image
  const hasValidImage = product.image && 
    product.image !== '/placeholder.svg' && 
    product.image.trim() !== '' &&
    !imageError;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    for (let i = 0; i < quantity; i++) {
      addItem(product);
    }
    toast({
      title: "Added to cart",
      description: `${quantity} ${product.name}${quantity > 1 ? 's' : ''} added to your cart.`,
    });
  };

  const handleAddToWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toast({
      title: "Added to wishlist",
      description: `${product.name} has been added to your wishlist.`,
    });
  };

  const handleImageError = () => {
    setImageError(true);
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`w-3 h-3 ${
              i < Math.floor(rating)
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <Link to={`/product/${product.id}`} className={`block ${className}`}>
      <Card className="card-product hover-lift h-full">
        <CardContent className="p-0">
          {/* Product Image */}
          <div className="relative aspect-square bg-muted overflow-hidden rounded-t-xl">
            {hasValidImage ? (
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-contain"
                loading="lazy"
                onError={handleImageError}
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-muted to-muted/50">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                  <Package className="w-8 h-8 text-muted-foreground" />
                </div>
                <span className="text-xs text-muted-foreground">No image available</span>
              </div>
            )}
            
            {/* Badges */}
            <div className="absolute top-3 left-3 flex flex-col gap-2">
              {product.isNew && (
                <Badge className="bg-primary text-primary-foreground text-xs px-2 py-1">
                  New
                </Badge>
              )}
              {product.originalPrice && product.originalPrice > product.price && (
                <Badge className="bg-destructive text-destructive-foreground text-xs px-2 py-1">
                  Sale
                </Badge>
              )}
              {product.freeShipping && (
                <Badge className="bg-success text-success-foreground text-xs px-2 py-1">
                  Free Shipping
                </Badge>
              )}
            </div>

            {/* Wishlist Button */}
            <Button
              size="sm"
              variant="ghost"
              className="absolute top-3 right-3 p-2 h-auto bg-background/80 hover:bg-background shadow-sm"
              onClick={handleAddToWishlist}
            >
              <Heart className="w-4 h-4" />
            </Button>
          </div>

          {/* Product Info */}
          <div className="p-4 space-y-3">
            {/* Category */}
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              {product.category}
            </div>

            {/* Product Name */}
            <h3 className="font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
              {product.name}
            </h3>

            {/* Rating & Reviews */}
            <div className="flex items-center gap-2">
              {renderStars(product.rating)}
              <span className="text-xs text-muted-foreground">
                ({product.reviews})
              </span>
            </div>

            {/* Price */}
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-foreground">
                KSh {product.price.toLocaleString()}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-sm text-muted-foreground line-through">
                  KSh {product.originalPrice.toLocaleString()}
                </span>
              )}
            </div>

            {/* Stock Status */}
            <div className="flex items-center gap-2 text-xs">
              {product.inStock ? (
                <>
                  <div className="w-2 h-2 bg-success rounded-full"></div>
                  <span className="text-success font-medium">In Stock</span>
                </>
              ) : (
                <>
                  <div className="w-2 h-2 bg-destructive rounded-full"></div>
                  <span className="text-destructive font-medium">Out of Stock</span>
                </>
              )}
            </div>

            {/* Quantity Selector and Add to Cart Button */}
            <div className="space-y-3 mt-4">
              {product.inStock && (
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">Qty:</span>
                  <QuantitySelector
                    quantity={quantity}
                    onQuantityChange={setQuantity}
                    className="border-muted"
                  />
                </div>
              )}
              
              <Button
                onClick={handleAddToCart}
                disabled={!product.inStock}
                className="w-full btn-primary"
                size="sm"
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                Add to Cart
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
};

export default CleanProductCard;