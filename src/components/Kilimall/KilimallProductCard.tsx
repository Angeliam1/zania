import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Truck, ShoppingCart, Scale, Bell, Package } from 'lucide-react';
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
  const [imageError, setImageError] = useState(false);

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

  const discountPercent = product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const rawStockLevel = product.stockLevel ?? Math.floor(Math.random() * 50) + 5;
  const stockLevel = product.inStock ? rawStockLevel : 0;
  const maxStock = 100;
  const stockPercent = Math.min((stockLevel / maxStock) * 100, 100);

  const hasValidImage = product.image && product.image !== '/placeholder.svg' && product.image.trim() !== '' && !imageError;

  return (
    <Link to={`/product/${product.id}`} className="block group">
      <div className="bg-card rounded-2xl overflow-hidden border border-border/40 shadow-sm hover:shadow-xl hover:shadow-foreground/5 transition-all duration-300 h-full flex flex-col hover:-translate-y-1">
        {/* Image */}
        <div className="relative">
          <div className={`${compact ? 'aspect-square' : 'aspect-[4/3]'} bg-muted/30 flex items-center justify-center p-3`}>
            {hasValidImage ? (
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-muted to-muted/50 rounded-xl">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-1">
                  <Package className="w-5 h-5 text-muted-foreground" />
                </div>
                <span className="text-[10px] text-muted-foreground">No image</span>
              </div>
            )}
          </div>

          {/* Discount Badge */}
          {discountPercent > 0 && (
            <div className="absolute top-2 left-2 bg-primary text-primary-foreground text-[10px] font-black px-2 py-1 rounded-lg shadow-md">
              -{discountPercent}%
            </div>
          )}

          {/* Compare */}
          <button
            onClick={handleAddToCompare}
            className={cn(
              'absolute top-2 right-2 w-7 h-7 rounded-xl flex items-center justify-center transition-all opacity-0 group-hover:opacity-100',
              isInCompare(product.id)
                ? 'bg-primary text-primary-foreground shadow-md'
                : 'bg-card/90 backdrop-blur-sm text-muted-foreground hover:bg-primary hover:text-primary-foreground shadow-sm'
            )}
            title={isInCompare(product.id) ? 'In compare list' : 'Add to compare'}
          >
            <Scale className="w-3.5 h-3.5" />
          </button>

          {/* Delivery Badge */}
          {!compact && (
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-r from-amber-400 to-orange-400 text-foreground flex items-center justify-center gap-1 py-1.5">
              <Truck className="w-3 h-3" />
              <span className="text-[10px] font-bold">Fast 1-3 Day Delivery</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-3 flex-1 flex flex-col">
          <h3 className={`font-semibold text-foreground ${compact ? 'text-xs line-clamp-2' : 'text-sm line-clamp-2'} mb-2 leading-snug`}>
            {product.name}
          </h3>

          {/* Price */}
          <div className="mb-2">
            <p className={`font-black text-foreground ${compact ? 'text-sm' : 'text-lg'}`}>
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
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-muted-foreground/20'
                    }`}
                  />
                ))}
              </div>
              <span className="text-[10px] text-muted-foreground font-medium">({product.reviews})</span>
            </div>
          )}

          {/* Stock Bar */}
          {!compact && (
            <div className="mt-auto mb-3">
              <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-1">
                <span className="font-medium">{product.inStock ? `${stockLevel} left` : 'Out of stock'}</span>
              </div>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-primary to-orange-500 rounded-full transition-all duration-500" 
                  style={{ width: `${stockPercent}%` }}
                />
              </div>
            </div>
          )}

          {/* Add to Cart */}
          {!compact && (
            product.inStock ? (
              <Button
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl h-9 text-xs shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30 transition-all"
                size="sm"
                onClick={handleAddToCart}
              >
                <ShoppingCart className="w-3.5 h-3.5 mr-1.5" />
                Add to Cart
              </Button>
            ) : (
              <Button
                variant="secondary"
                className="w-full rounded-xl h-9 text-xs font-semibold"
                size="sm"
                onClick={handleNotifyMe}
                disabled={isSubscribing}
              >
                <Bell className="w-3.5 h-3.5 mr-1.5" />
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
