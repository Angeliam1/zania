import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Star, ShoppingCart, Heart, Share2, Truck, Shield, RotateCcw, ArrowLeft, ChevronLeft, ChevronRight, Package, Cpu, Battery, Ruler, MessageCircle, Scale, Bell } from 'lucide-react';
import ShareButton from '@/components/ShareButton';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useCompare } from '@/context/CompareContext';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { convertDatabaseProductToProduct } from '@/utils/productUtils';
import { useWishlist } from '@/hooks/useWishlist';
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed';
import { useStockNotifications } from '@/hooks/useStockNotifications';
import { toast } from '@/hooks/use-toast';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { ReviewsList } from '@/components/Reviews/ReviewsList';
import EnhancedReviewsList from '@/components/Reviews/EnhancedReviewsList';
import ProductRecommendations from '@/components/ProductRecommendations';
import { useProductVariants } from '@/hooks/useProductVariants';
import VariantSelector from '@/components/Products/VariantSelector';
import { ProductVariant } from '@/types';

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { user } = useAuth();
  const { addToCompare, isInCompare } = useCompare();
  const { products: dbProducts } = useDatabaseProducts();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { addToRecentlyViewed } = useRecentlyViewed();
  const { subscribeToBackInStock } = useStockNotifications();
  const { variants } = useProductVariants(id);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [isSubscribingNotify, setIsSubscribingNotify] = useState(false);

  const dbProduct = dbProducts.find(p => p.id === id);
  const product = dbProduct ? convertDatabaseProductToProduct(dbProduct) : null;

  // Set default variant when variants are loaded
  useEffect(() => {
    if (variants.length > 0 && !selectedVariant) {
      const defaultVariant = variants.find(v => v.is_default) || variants[0];
      setSelectedVariant(defaultVariant);
    }
  }, [variants, selectedVariant]);

  // Scroll to top and track recently viewed when component mounts or product changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (id) {
      addToRecentlyViewed(id);
    }
  }, [id, addToRecentlyViewed]);

  // Get current price and stock from selected variant
  const currentPrice = selectedVariant?.price ?? product?.price ?? 0;
  // IMPORTANT: 0 stock is valid — don't use `||` fallbacks
  const currentStock = selectedVariant?.stock_quantity ?? product?.stockLevel ?? 0;
  const isInStock = currentStock > 0;

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Product Not Found</h1>
            <Button onClick={() => navigate('/products')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Products
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const handleAddToCart = () => {
    if (!isInStock) {
      toast({
        title: "Out of Stock",
        description: "This item is currently unavailable. Get notified when it's back!",
        variant: "destructive",
      });
      return;
    }
    
    for (let i = 0; i < quantity; i++) {
      const success = addItem(product);
      if (!success) return; // Stop if blocked
    }
    toast({
      title: "Added to cart",
      description: `${quantity}x ${product.name} added to your cart.`,
    });
  };

  const handleNotifyWhenInStock = async () => {
    if (!product) return;
    
    setIsSubscribingNotify(true);
    try {
      await subscribeToBackInStock(product.id, product.name);
    } finally {
      setIsSubscribingNotify(false);
    }
  };

  const handleAddToWishlist = async () => {
    if (!user) {
      toast({
        title: "Login required",
        description: "Please login to add items to your wishlist.",
        variant: "destructive",
      });
      return;
    }

    try {
      if (isInWishlist(product.id)) {
        await removeFromWishlist(product.id);
        toast({
          title: "Removed from wishlist",
          description: `${product.name} removed from your wishlist.`,
        });
      } else {
        await addToWishlist(product.id);
        toast({
          title: "Added to wishlist",
          description: `${product.name} added to your wishlist.`,
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update wishlist",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      {/* Add bottom padding on mobile for sticky nav */}
      <div className="flex-1 py-8 pb-safe-bottom">
        <div className="container mx-auto px-4">
          {/* Breadcrumb */}
          <div className="flex items-center space-x-2 text-sm text-muted-foreground mb-6">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => navigate('/products')}
              className="p-0 h-auto"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back to Products
            </Button>
            <span>/</span>
            <span>{product.category}</span>
            <span>/</span>
            <span className="text-foreground">{product.name}</span>
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* Product Images */}
            <div className="space-y-4">
              <div className="relative">
                <div className="aspect-square rounded-lg overflow-hidden bg-gray-100 relative">
                  {product.image && product.image !== '/placeholder.svg' ? (
                    <img
                      src={product.images && product.images.length > 0 
                        ? (product.images[selectedImageIndex] || product.image)
                        : product.image
                      }
                      alt={product.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        e.currentTarget.nextElementSibling?.classList.remove('hidden');
                      }}
                    />
                  ) : null}
                  <div className={`w-full h-full flex items-center justify-center bg-gray-200 ${product.image && product.image !== '/placeholder.svg' ? 'hidden' : ''}`}>
                    <div className="text-center text-gray-500">
                      <div className="w-16 h-16 mx-auto mb-2 bg-gray-300 rounded-full flex items-center justify-center">
                        <span className="text-2xl">📷</span>
                      </div>
                      <p className="text-sm">No image available</p>
                    </div>
                  </div>
                  
                  {/* Navigation arrows for main image */}
                  {product.images && product.images.length > 1 && (
                    <>
                      <Button
                        variant="secondary"
                        size="icon"
                        className="absolute left-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-white/80 hover:bg-white shadow-lg"
                        onClick={() => setSelectedImageIndex(selectedImageIndex > 0 ? selectedImageIndex - 1 : product.images!.length - 1)}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="secondary"
                        size="icon"
                        className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-white/80 hover:bg-white shadow-lg"
                        onClick={() => setSelectedImageIndex(selectedImageIndex < product.images!.length - 1 ? selectedImageIndex + 1 : 0)}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                  
                  {/* Image indicator dots */}
                  {product.images && product.images.length > 1 && (
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1">
                      {product.images.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setSelectedImageIndex(index)}
                          className={`w-2 h-2 rounded-full transition-colors ${
                            selectedImageIndex === index ? 'bg-white' : 'bg-white/50'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
              
              {/* Thumbnail carousel */}
              {product.images && product.images.length > 1 && (
                <Carousel className="w-full">
                  <CarouselContent className="ml-0">
                    {product.images.map((image, index) => (
                      <CarouselItem key={index} className="pl-2 basis-1/5 md:basis-1/6">
                        <button
                          onClick={() => setSelectedImageIndex(index)}
                          className={`aspect-square rounded-md overflow-hidden border-2 transition-colors ${
                            selectedImageIndex === index ? 'border-primary' : 'border-border hover:border-primary/50'
                          }`}
                        >
                          <img
                            src={image}
                            alt={`${product.name} ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  <CarouselPrevious />
                  <CarouselNext />
                </Carousel>
              )}
            </div>

            {/* Product Details */}
            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="secondary">{product.brand}</Badge>
                  {product.isNew && <Badge variant="default">New</Badge>}
                  {product.originalPrice && (
                    <Badge variant="destructive">Sale</Badge>
                  )}
                </div>
                
                <h1 className="text-3xl font-bold mb-4">{product.name}</h1>
                
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex items-center">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-5 h-5 ${
                          i < Math.floor(product.rating)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {product.rating} ({product.reviews} reviews)
                  </span>
                </div>

                <div className="flex items-center gap-3 mb-6">
                  <span className="text-3xl font-bold">
                    KSh {currentPrice.toLocaleString()}
                  </span>
                  {product.originalPrice && (
                    <span className="text-xl text-muted-foreground line-through">
                      KSh {product.originalPrice.toLocaleString()}
                    </span>
                  )}
                  {variants.length > 1 && (
                    <span className="text-sm text-muted-foreground">
                      (Price varies by option)
                    </span>
                  )}
                </div>

                <p className="text-muted-foreground mb-6">
                  {product.description}
                </p>
              </div>

              {/* Variant Selector */}
              {variants.length > 0 && selectedVariant && (
                <div className="border-t border-b py-4">
                  <VariantSelector
                    variants={variants}
                    selectedVariant={selectedVariant}
                    onVariantChange={setSelectedVariant}
                  />
                </div>
              )}

              {/* Stock Status */}
              <div className="flex items-center gap-2">
                {isInStock ? (
                  <>
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-green-600 font-medium">In Stock</span>
                    {currentStock < 10 && (
                      <span className="text-orange-600 text-sm">
                        Only {currentStock} left!
                      </span>
                    )}
                  </>
                ) : (
                  <>
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span className="text-red-600 font-medium">Out of Stock</span>
                  </>
                )}
              </div>

              {/* Quantity and Add to Cart */}
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <span className="font-medium">Quantity:</span>
                  <div className="flex items-center border rounded-md">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1}
                    >
                      -
                    </Button>
                    <span className="px-4 py-2 font-medium">{quantity}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setQuantity(quantity + 1)}
                      disabled={!isInStock}
                    >
                      +
                    </Button>
                  </div>
                </div>

                <div className="flex gap-3 flex-wrap">
                  {isInStock ? (
                    <Button
                      onClick={handleAddToCart}
                      className="flex-1 min-w-[140px]"
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      Add to Cart
                    </Button>
                  ) : (
                    <Button
                      onClick={handleNotifyWhenInStock}
                      disabled={isSubscribingNotify}
                      variant="secondary"
                      className="flex-1 min-w-[140px]"
                    >
                      <Bell className="w-4 h-4 mr-2" />
                      {isSubscribingNotify ? 'Setting up...' : 'Notify When In Stock'}
                    </Button>
                  )}
                  
                  {/* WhatsApp Order Button */}
                  <a
                    href={`https://wa.me/254725333337?text=${encodeURIComponent(`Hi Digital Den, I am interested in ${product.name} (KSh ${currentPrice.toLocaleString()}). Is it available?`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-[140px]"
                  >
                    <Button
                      variant="outline"
                      className="w-full bg-green-600 hover:bg-green-700 text-white border-green-600 hover:border-green-700"
                    >
                      <MessageCircle className="w-4 h-4 mr-2" />
                      Order via WhatsApp
                    </Button>
                  </a>
                  
                  <Button
                    variant="outline"
                    onClick={handleAddToWishlist}
                  >
                    <Heart className={`w-4 h-4 ${isInWishlist(product.id) ? 'fill-red-500 text-red-500' : ''}`} />
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => addToCompare(product.id)}
                    className={isInCompare(product.id) ? 'border-primary text-primary' : ''}
                  >
                    <Scale className={`w-4 h-4 ${isInCompare(product.id) ? 'text-primary' : ''}`} />
                  </Button>
                  <ShareButton
                    title={product.name}
                    url={`${window.location.origin}/product/${product.id}`}
                    description={`Check out this amazing ${product.name} at KSh ${product.price.toLocaleString()}!`}
                    image={product.image}
                    variant="outline"
                  />
                </div>
              </div>

              {/* Quick Specs */}
              <Card>
                <CardContent className="p-4">
                  <h4 className="font-semibold mb-4 text-sm">Quick Specs</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                      <Package className="w-5 h-5 text-primary" />
                      <div>
                        <p className="text-xs text-muted-foreground">Brand</p>
                        <p className="text-sm font-medium">{product.brand}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                      <Truck className="w-5 h-5 text-primary" />
                      <div>
                        <p className="text-xs text-muted-foreground">Delivery</p>
                        <p className="text-sm font-medium">Free in Nairobi</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                      <Shield className="w-5 h-5 text-primary" />
                      <div>
                        <p className="text-xs text-muted-foreground">Warranty</p>
                        <p className="text-sm font-medium">1 Year</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                      <RotateCcw className="w-5 h-5 text-primary" />
                      <div>
                        <p className="text-xs text-muted-foreground">Returns</p>
                        <p className="text-sm font-medium">30 Days</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Product Details Tabs */}
          <div className="mt-12">
            <Tabs defaultValue="features" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="features">Features</TabsTrigger>
                <TabsTrigger value="specs">Specifications</TabsTrigger>
                <TabsTrigger value="reviews">Reviews</TabsTrigger>
              </TabsList>
              
              <TabsContent value="features" className="mt-6">
                <Card>
                  <CardContent className="p-6">
                    <h3 className="text-lg font-semibold mb-4">Key Features</h3>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {product.features.map((feature, index) => (
                        <li key={index} className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-primary rounded-full"></div>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="specs" className="mt-6">
                <Card>
                  <CardContent className="p-6">
                    <h3 className="text-lg font-semibold mb-4">Specifications</h3>
                    <div className="rounded-lg overflow-hidden border">
                      <table className="w-full">
                        <tbody>
                          <tr className="bg-muted/50">
                            <td className="px-4 py-3 font-medium text-sm">Brand</td>
                            <td className="px-4 py-3 text-sm">{product.brand}</td>
                          </tr>
                          <tr>
                            <td className="px-4 py-3 font-medium text-sm">Category</td>
                            <td className="px-4 py-3 text-sm">{product.category}</td>
                          </tr>
                          <tr className="bg-muted/50">
                            <td className="px-4 py-3 font-medium text-sm">Model</td>
                            <td className="px-4 py-3 text-sm">{product.name}</td>
                          </tr>
                          <tr>
                            <td className="px-4 py-3 font-medium text-sm">Warranty</td>
                            <td className="px-4 py-3 text-sm">1 Year Manufacturer Warranty</td>
                          </tr>
                          <tr className="bg-muted/50">
                            <td className="px-4 py-3 font-medium text-sm">Condition</td>
                            <td className="px-4 py-3 text-sm">Brand New</td>
                          </tr>
                          <tr>
                            <td className="px-4 py-3 font-medium text-sm">Origin</td>
                            <td className="px-4 py-3 text-sm">Imported (Authentic)</td>
                          </tr>
                          <tr className="bg-muted/50">
                            <td className="px-4 py-3 font-medium text-sm">Availability</td>
                            <td className="px-4 py-3 text-sm">{isInStock ? 'In Stock' : 'Out of Stock'}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="reviews" className="mt-6">
                <ReviewsList productId={product.id} />
              </TabsContent>
            </Tabs>
          </div>
        </div>
        {/* Customer Reviews */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <EnhancedReviewsList productId={product.id} />
          </div>
        </section>

        {/* Related Products */}
        <section className="py-12 bg-muted/50">
          <div className="container mx-auto px-4">
            <ProductRecommendations 
              productId={product.id} 
              category={product.category}
              title="Customers Also Viewed" 
              showTitle={true} 
            />
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
};

export default ProductDetailPage;