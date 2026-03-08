import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, ShoppingCart, Trash2, Bell, ArrowRight } from 'lucide-react';
import { useWishlist } from '@/hooks/useWishlist';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Skeleton } from '@/components/ui/skeleton';

const WishlistPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { wishlistItems, removeFromWishlist, loading } = useWishlist();
  const { addItem } = useCart();

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4 px-4">
            <div className="w-20 h-20 bg-muted rounded-2xl flex items-center justify-center mx-auto">
              <Heart className="w-10 h-10 text-muted-foreground" />
            </div>
            <h1 className="text-2xl font-black">Sign in to view your Wishlist</h1>
            <p className="text-muted-foreground text-sm max-w-sm mx-auto">
              Save your favorite items and get notified when prices drop.
            </p>
            <Button onClick={() => navigate('/auth')} className="rounded-xl font-bold">
              Sign In <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const handleAddToCart = (item: any) => {
    if (item.product) {
      addItem({
        id: item.product.id,
        name: item.product.name,
        price: item.product.price,
        image: item.product.image_url || item.product.image || '/placeholder.svg',
        rating: item.product.rating || 4.5,
        reviews: item.product.reviews_count || 0,
        category: item.product.category || 'General',
        brand: item.product.brand || 'Generic',
        description: item.product.description || '',
        features: [],
        inStock: item.product.in_stock !== false,
      });
      toast({ title: 'Added to cart', description: `${item.product.name} added.` });
    }
  };

  const handleMoveAllToCart = () => {
    wishlistItems.forEach(item => handleAddToCart(item));
    toast({ title: 'All items added to cart', description: `${wishlistItems.length} items moved to cart.` });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <div className="flex-1 py-6 md:py-10">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-black">My Wishlist</h1>
              <p className="text-muted-foreground text-sm mt-1">
                {wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'} saved
              </p>
            </div>
            {wishlistItems.length > 0 && (
              <Button onClick={handleMoveAllToCart} className="rounded-xl font-bold">
                <ShoppingCart className="w-4 h-4 mr-2" />
                Add All to Cart
              </Button>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-72 rounded-2xl" />
              ))}
            </div>
          ) : wishlistItems.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-24 h-24 bg-muted rounded-3xl flex items-center justify-center mx-auto mb-6">
                <Heart className="w-12 h-12 text-muted-foreground/40" />
              </div>
              <h2 className="text-xl font-bold mb-2">Your wishlist is empty</h2>
              <p className="text-muted-foreground text-sm mb-6 max-w-sm mx-auto">
                Browse products and tap the heart icon to save items you love.
              </p>
              <Button onClick={() => navigate('/products')} className="rounded-xl font-bold">
                Browse Products <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {wishlistItems.map(item => {
                const product = item.product;
                if (!product) return null;
                const imageUrl = product.image_url || product.image || '/placeholder.svg';
                const discount = product.original_price && product.original_price > product.price
                  ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
                  : 0;

                return (
                  <Card key={item.id} className="group rounded-2xl overflow-hidden border-border/30 hover:shadow-lg transition-all">
                    <div className="relative aspect-square bg-muted/20">
                      <img
                        src={imageUrl}
                        alt={product.name}
                        className="w-full h-full object-contain p-4 cursor-pointer"
                        onClick={() => navigate(`/product/${product.id}`)}
                        onError={(e) => { e.currentTarget.src = '/placeholder.svg'; }}
                      />
                      {discount > 0 && (
                        <Badge className="absolute top-2 left-2 bg-primary text-primary-foreground text-xs font-black border-0 rounded-lg">
                          -{discount}%
                        </Badge>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-2 right-2 h-8 w-8 bg-card/80 backdrop-blur-sm rounded-xl hover:bg-destructive/10"
                        onClick={() => {
                          removeFromWishlist(item.product_id);
                          toast({ title: 'Removed', description: `${product.name} removed from wishlist.` });
                        }}
                      >
                        <Trash2 className="w-3.5 h-3.5 text-destructive" />
                      </Button>
                    </div>
                    <CardContent className="p-3 space-y-2">
                      <p
                        className="text-sm font-semibold line-clamp-2 cursor-pointer hover:text-primary transition-colors"
                        onClick={() => navigate(`/product/${product.id}`)}
                      >
                        {product.name}
                      </p>
                      <div className="flex items-baseline gap-2">
                        <span className="text-base font-black text-foreground">
                          KSh {product.price?.toLocaleString()}
                        </span>
                        {product.original_price && (
                          <span className="text-xs text-muted-foreground line-through">
                            KSh {product.original_price.toLocaleString()}
                          </span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="flex-1 rounded-xl text-xs font-bold h-9"
                          onClick={() => handleAddToCart(item)}
                          disabled={product.in_stock === false}
                        >
                          {product.in_stock === false ? (
                            <><Bell className="w-3 h-3 mr-1" /> Notify</>
                          ) : (
                            <><ShoppingCart className="w-3 h-3 mr-1" /> Add to Cart</>
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default WishlistPage;
