import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Truck, ShoppingCart, Scale, Bell } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useCompare } from '@/context/CompareContext';
import { useStockNotifications } from '@/hooks/useStockNotifications';
import { toast } from '@/hooks/use-toast';
import { Product } from '@/types';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface KilimallProductCardProps {
  product: Product;
  compact?: boolean;
}

const KilimallProductCard: React.FC<KilimallProductCardProps> = ({ product, compact = false }) => {
  const { addItem } = useCart();
  const { addToCompare, isInCompare } = useCompare();
  const { subscribeToBackInStock } = useStockNotifications();
  const [isSubscribing, setIsSubscribing] = useState(false);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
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

  // Calculate discount percentage
  const discountPercent = product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  // Stock level (IMPORTANT: 0 is a valid value — don't fallback to random)
  const rawStockLevel = product.stockLevel ?? Math.floor(Math.random() * 50) + 5;
  const stockLevel = product.inStock ? rawStockLevel : 0;
  const maxStock = 100;
  const stockPercent = Math.min((stockLevel / maxStock) * 100, 100);

  return (
    <Link to={`/product/${product.id}`} className="block">
      <div className="kilimall-product-card h-full flex flex-col">
        {/* Image Container */}
        <div className="relative">
          <div className={`${compact ? 'aspect-square' : 'aspect-[4/3]'} bg-muted/30 flex items-center justify-center p-2`}>
            {product.image && product.image !== '/placeholder.svg' ? (
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-contain"
                loading="lazy"
                onError={(e) => {
                  // Replace broken image with placeholder
                  e.currentTarget.style.display = 'none';
                  const placeholder = e.currentTarget.nextElementSibling as HTMLElement;
                  if (placeholder) placeholder.style.display = 'flex';
                }}
              />
            ) : null}
            {/* Placeholder fallback - shown when no image or on error */}
            <div 
              className={`absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-muted to-muted/50 ${product.image && product.image !== '/placeholder.svg' ? 'hidden' : 'flex'}`}
              style={{ display: product.image && product.image !== '/placeholder.svg' ? 'none' : 'flex' }}
            >
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-1">
                <span className="text-2xl">📦</span>
              </div>
              <span className="text-[10px] text-muted-foreground">No image</span>
            </div>
          </div>

          {/* Discount Badge */}
          {discountPercent > 0 && (
            <div className="absolute top-2 left-2 bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded">
              -{discountPercent}%
            </div>
          )}

          {/* Compare Button */}
          <button
            onClick={handleAddToCompare}
            className={cn(
              'absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center transition-colors',
              isInCompare(product.id)
                ? 'bg-primary text-primary-foreground'
                : 'bg-white/90 text-muted-foreground hover:bg-primary hover:text-primary-foreground'
            )}
            title={isInCompare(product.id) ? 'In compare list' : 'Add to compare'}
          >
            <Scale className="w-4 h-4" />
          </button>

          {/* Yellow Delivery Badge */}
          <div className="absolute bottom-0 left-0 right-0 delivery-badge flex items-center justify-center gap-1 py-1">
            <Truck className="w-3 h-3" />
            <span>Fast 1-3 Day Delivery</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-3 flex-1 flex flex-col">
          {/* Product Name */}
          <h3 className={`font-medium text-foreground ${compact ? 'text-xs line-clamp-2' : 'text-sm line-clamp-2'} mb-2`}>
            {product.name}
          </h3>

          {/* Price */}
          <div className="mb-2">
            <p className={`font-bold text-primary ${compact ? 'text-sm' : 'text-lg'}`}>
              KSh {product.price.toLocaleString()}
            </p>
            {product.originalPrice && product.originalPrice > product.price && (
              <p className="text-xs text-muted-foreground line-through">
                KSh {product.originalPrice.toLocaleString()}
              </p>
            )}
          </div>

          {/* Rating */}
          {!compact && (
            <div className="flex items-center gap-1 mb-2">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3 h-3 ${
                      i < Math.floor(product.rating)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-muted-foreground/30'
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs text-muted-foreground">({product.reviews})</span>
            </div>
          )}

          {/* Stock Bar */}
          <div className="mt-auto">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>{product.inStock ? `${stockLevel} items left` : 'Out of stock'}</span>
            </div>
            <div className="stock-bar">
              <div 
                className="stock-bar-fill" 
                style={{ width: `${stockPercent}%` }}
              />
            </div>
          </div>

          {/* Add to Cart / Notify Me Button - Only on non-compact */}
          {!compact && (
            product.inStock ? (
              <Button
                className="w-full mt-3 bg-primary hover:bg-primary/90 text-primary-foreground"
                size="sm"
                onClick={handleAddToCart}
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                Add to Cart
              </Button>
            ) : (
              <Button
                variant="secondary"
                className="w-full mt-3"
                size="sm"
                onClick={handleNotifyMe}
                disabled={isSubscribing}
              >
                <Bell className="w-4 h-4 mr-2" />
                {isSubscribing ? 'Setting up...' : 'Notify Me'}
              </Button>
            )
          )}
        </div>
      </div>
    </Link>
  );
};

export default KilimallProductCard;
