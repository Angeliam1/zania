import React, { useEffect, useState } from 'react';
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
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [product.id, product.image]);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const success = addItem(product);
    if (success) {
      toast({ title: "Added to cart", description: `${product.name} added to your cart.` });
    }
  };

  const handleNotifyMe = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsSubscribing(true);
    try { await subscribeToBackInStock(product.id, product.name); } finally { setIsSubscribing(false); }
  };

  const handleAddToCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCompare(product.id);
  };

  const discountPercent = product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const stockLevel = product.stockLevel ?? 0;
  const stockPercent = product.inStock ? Math.min((stockLevel / 100) * 100, 100) : 0;
  const imageSrc = !imageError && product.image?.trim() ? product.image : '/placeholder.svg';

  return (
    <Link to={`/product/${product.id}`} className="block group">
      <div className="bg-card rounded-2xl overflow-hidden border border-border/40 shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 h-full flex flex-col hover:-translate-y-1">
        {/* Image */}
        <div className="relative">
          <div className={`${compact ? 'aspect-square' : 'aspect-[4/3]'} bg-white flex items-center justify-center p-3`}>
            <img src={imageSrc} alt={product.name} className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500" loading="lazy" onError={() => setImageError(true)} />
          </div>

          {discountPercent > 0 && (
            <div className="absolute top-2 left-2 bg-accent text-accent-foreground text-[10px] font-black px-2 py-1 rounded-lg shadow-md">
              -{discountPercent}%
            </div>
          )}

          <button
            onClick={handleAddToCompare}
            className={cn(
              'absolute top-2 right-2 w-7 h-7 rounded-xl flex items-center justify-center transition-all opacity-0 group-hover:opacity-100',
              isInCompare(product.id)
                ? 'bg-accent text-accent-foreground shadow-md'
                : 'bg-card/90 backdrop-blur-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground shadow-sm'
            )}
            title={isInCompare(product.id) ? 'In compare list' : 'Add to compare'}
          >
            <Scale className="w-3.5 h-3.5" />
          </button>

          {!compact && product.inStock && (
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-r from-accent to-warning text-accent-foreground flex items-center justify-center gap-1 py-1.5">
              <Truck className="w-3 h-3" />
              <span className="text-[10px] font-bold">{product.unit || 'Fast 1-3 Day Delivery'}</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-3 flex-1 flex flex-col">
          <h3 className={`font-semibold text-foreground ${compact ? 'text-xs line-clamp-2' : 'text-sm line-clamp-2'} mb-2 leading-snug`}>
            {product.name}
          </h3>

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

          {!compact && (
            <div className="flex items-center gap-1 mb-2">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-3 h-3 ${i < Math.floor(product.rating) ? 'fill-warning text-warning' : 'text-muted-foreground/20'}`} />
                ))}
              </div>
              <span className="text-[10px] text-muted-foreground font-medium">({product.reviews})</span>
            </div>
          )}

          {!compact && (
            <div className="mt-auto mb-3">
              <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-1">
                <span className="font-medium">{product.inStock ? `${stockLevel} left` : 'Out of stock'}</span>
              </div>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-accent to-warning rounded-full transition-all duration-500" style={{ width: `${stockPercent}%` }} />
              </div>
            </div>
          )}

          {!compact && (
            product.inStock ? (
              <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold rounded-xl h-9 text-xs shadow-md shadow-accent/20 transition-all" size="sm" onClick={handleAddToCart}>
                <ShoppingCart className="w-3.5 h-3.5 mr-1.5" />
                Add to Cart
              </Button>
            ) : (
              <Button variant="secondary" className="w-full rounded-xl h-9 text-xs font-semibold" size="sm" onClick={handleNotifyMe} disabled={isSubscribing}>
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
