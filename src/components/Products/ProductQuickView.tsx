import React, { useState } from 'react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, ShoppingCart, Heart, Package, Eye } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/hooks/useWishlist';
import { useAuth } from '@/context/AuthContext';
import { toast } from '@/hooks/use-toast';
import { Link } from 'react-router-dom';
import { Product } from '@/types';

interface ProductQuickViewProps {
  product: Product | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ProductQuickView: React.FC<ProductQuickViewProps> = ({ product, open, onOpenChange }) => {
  const { addItem } = useCart();
  const { user } = useAuth();
  const { wishlistItems, addToWishlist, removeFromWishlist } = useWishlist();
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;

  const isWishlisted = wishlistItems.some(w => w.product_id === product.id);
  const hasDiscount = product.originalPrice && product.originalPrice > product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.originalPrice! - product.price) / product.originalPrice!) * 100)
    : 0;

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addItem(product);
    }
    toast({ title: "Added to cart", description: `${quantity}x ${product.name} added.` });
    onOpenChange(false);
  };

  const handleToggleWishlist = async () => {
    if (!user) {
      toast({ title: "Sign in required", variant: "destructive" });
      return;
    }
    if (isWishlisted) {
      const item = wishlistItems.find(w => w.product_id === product.id);
      if (item) await removeFromWishlist(item.id);
    } else {
      await addToWishlist(product.id);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden rounded-2xl">
        <DialogTitle className="sr-only">Quick View: {product.name}</DialogTitle>
        <div className="grid md:grid-cols-2 gap-0">
          {/* Image */}
          <div className="relative bg-muted/20 aspect-square flex items-center justify-center p-6">
            {product.image && product.image !== '/placeholder.svg' ? (
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-contain"
              />
            ) : (
              <Package className="w-16 h-16 text-muted-foreground/30" />
            )}
            {hasDiscount && (
              <Badge className="absolute top-3 left-3 bg-destructive text-destructive-foreground font-bold border-0">
                -{discountPercent}%
              </Badge>
            )}
          </div>

          {/* Details */}
          <div className="p-6 space-y-4 flex flex-col">
            <div>
              <Badge variant="secondary" className="text-xs mb-2">{product.brand}</Badge>
              <h2 className="text-lg font-bold text-foreground leading-tight">{product.name}</h2>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`w-3.5 h-3.5 ${i < Math.floor(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/20'}`} />
                ))}
              </div>
              <span className="text-xs text-muted-foreground">({product.reviews} reviews)</span>
            </div>

            <div className="bg-muted/30 rounded-xl p-4">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-foreground">KSh {product.price.toLocaleString()}</span>
                {hasDiscount && (
                  <span className="text-sm text-muted-foreground line-through">KSh {product.originalPrice!.toLocaleString()}</span>
                )}
              </div>
              {hasDiscount && (
                <p className="text-xs text-emerald-600 font-semibold mt-1">
                  Save KSh {(product.originalPrice! - product.price).toLocaleString()}
                </p>
              )}
            </div>

            <p className="text-sm text-muted-foreground line-clamp-3">{product.description}</p>

            <div className="flex items-center gap-2 text-xs">
              {product.inStock ? (
                <>
                  <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                  <span className="text-emerald-600 font-medium">In Stock</span>
                </>
              ) : (
                <>
                  <div className="w-2 h-2 bg-destructive rounded-full" />
                  <span className="text-destructive font-medium">Out of Stock</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-3 mt-auto pt-4">
              <div className="flex items-center bg-muted/50 rounded-lg border border-border/30">
                <Button variant="ghost" size="sm" onClick={() => setQuantity(Math.max(1, quantity - 1))} className="h-9 w-9 rounded-none">-</Button>
                <span className="px-3 text-sm font-bold">{quantity}</span>
                <Button variant="ghost" size="sm" onClick={() => setQuantity(quantity + 1)} className="h-9 w-9 rounded-none">+</Button>
              </div>
              <Button onClick={handleAddToCart} disabled={!product.inStock} className="flex-1 h-10 rounded-xl font-bold text-sm">
                <ShoppingCart className="w-4 h-4 mr-1.5" />
                Add to Cart
              </Button>
              <Button variant="outline" size="icon" onClick={handleToggleWishlist} className="h-10 w-10 rounded-xl">
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-destructive text-destructive' : ''}`} />
              </Button>
            </div>

            <Link
              to={`/product/${product.id}`}
              onClick={() => onOpenChange(false)}
              className="flex items-center justify-center gap-1.5 text-xs text-primary font-semibold hover:underline pt-1"
            >
              <Eye className="w-3.5 h-3.5" />
              View Full Details
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProductQuickView;
