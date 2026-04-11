import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Star, ShoppingCart, Heart, Truck, Shield, RotateCcw, ArrowLeft, ChevronLeft, ChevronRight, Package, MessageCircle, Scale, Bell, Check, ZoomIn, Store } from 'lucide-react';
import ImageZoom from '@/components/Products/ImageZoom';
import TranslateButton from '@/components/Products/TranslateButton';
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
import MarketplaceHeader from '@/components/Marketplace/MarketplaceHeader';
import MarketplaceBottomNav from '@/components/Marketplace/MarketplaceBottomNav';
import Footer from '@/components/Footer';
import { ReviewsList } from '@/components/Reviews/ReviewsList';
import EnhancedReviewsList from '@/components/Reviews/EnhancedReviewsList';
import ProductRecommendations from '@/components/ProductRecommendations';
import FrequentlyBoughtTogether from '@/components/Products/FrequentlyBoughtTogether';
import { useProductVariants } from '@/hooks/useProductVariants';
import VariantSelector from '@/components/Products/VariantSelector';
import ProductQA from '@/components/Products/ProductQA';
import { useProductReviews } from '@/hooks/useProductReviews';
import ProductStructuredData from '@/components/SEO/ProductStructuredData';
import BreadcrumbStructuredData from '@/components/SEO/BreadcrumbStructuredData';
import SEOHead from '@/components/SEO/SEOHead';
import ProductTrustBar from '@/components/Products/ProductTrustBar';
import CustomersAlsoBought from '@/components/Products/CustomersAlsoBought';
import RecentlyViewed from '@/components/RecentlyViewed';
import { ProductVariant } from '@/types';

const SECTION_IDS = ['overview', 'specifications', 'features', 'explore', 'reviews'] as const;
type SectionId = typeof SECTION_IDS[number];

const SECTION_LABELS: Record<SectionId, string> = {
  overview: 'Overview',
  specifications: 'Specifications',
  features: 'Features',
  explore: 'Explore',
  reviews: 'Reviews',
};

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
  const { stats: reviewStats } = useProductReviews(id);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [isSubscribingNotify, setIsSubscribingNotify] = useState(false);
  const [translatedDescription, setTranslatedDescription] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<SectionId>('overview');
  const [showStickyNav, setShowStickyNav] = useState(false);
  const stickyNavRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Record<SectionId, HTMLElement | null>>({
    overview: null,
    specifications: null,
    features: null,
    explore: null,
    reviews: null,
  });
  const navTriggerRef = useRef<HTMLDivElement>(null);

  // Sticky nav visibility based on scroll past the product info area
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setShowStickyNav(!entry.isIntersecting),
      { threshold: 0, rootMargin: '-80px 0px 0px 0px' }
    );
    if (navTriggerRef.current) observer.observe(navTriggerRef.current);
    return () => observer.disconnect();
  }, []);

  // Track active section via IntersectionObserver
  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    const stickyOffset = 120;

    SECTION_IDS.forEach((sectionId) => {
      const el = sectionRefs.current[sectionId];
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveSection(sectionId);
        },
        { threshold: 0.15, rootMargin: `-${stickyOffset}px 0px -60% 0px` }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const scrollToSection = useCallback((sectionId: SectionId) => {
    const el = sectionRefs.current[sectionId];
    if (!el) return;
    const offset = 72;
    const top = el.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  }, []);

  const dbProduct = dbProducts.find(p => p.id === id);
  const product = dbProduct ? convertDatabaseProductToProduct(dbProduct) : null;

  useEffect(() => {
    if (variants.length > 0 && !selectedVariant) {
      const defaultVariant = variants.find(v => v.is_default) || variants[0];
      setSelectedVariant(defaultVariant);
    }
  }, [variants, selectedVariant]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (id) {
      addToRecentlyViewed(id);
    }
  }, [id, addToRecentlyViewed]);

  const currentPrice = selectedVariant?.price ?? product?.price ?? 0;
  const currentStock = selectedVariant?.stock_quantity ?? product?.stockLevel ?? 0;
  const isInStock = currentStock > 0;

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <MarketplaceHeader />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="w-20 h-20 bg-muted rounded-2xl flex items-center justify-center mx-auto">
              <Package className="w-10 h-10 text-muted-foreground" />
            </div>
            <h1 className="text-2xl font-black">Product Not Found</h1>
            <p className="text-muted-foreground text-sm">This product may have been removed or doesn't exist.</p>
            <Button onClick={() => navigate('/products')} className="rounded-xl">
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
        description: "This item is currently unavailable.",
        variant: "destructive",
      });
      return;
    }
    
    // Build cart product with variant composite ID
    const cartProduct = {
      ...product,
      id: selectedVariant ? `${product.id}__${selectedVariant.id}` : product.id,
      price: currentPrice,
      stockLevel: currentStock,
      inStock: isInStock,
    };
    
    for (let i = 0; i < quantity; i++) {
      const success = addItem(cartProduct);
      if (!success) return;
    }
    const variantLabel = selectedVariant
      ? ` (${selectedVariant.name}: ${selectedVariant.value})`
      : '';
    toast({
      title: "Added to cart",
      description: `${quantity}x ${product.name}${variantLabel} added to your cart.`,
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
        toast({ title: "Removed from wishlist", description: `${product.name} removed.` });
      } else {
        await addToWishlist(product.id);
        toast({ title: "Added to wishlist", description: `${product.name} saved.` });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update wishlist",
        variant: "destructive",
      });
    }
  };

  const discountPercent = product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const productUrl = `https://zania.co.ke/product/${product.id}`;

  return (
    <div className="min-h-screen flex flex-col bg-background pb-20 lg:pb-0">
      <SEOHead
        title={`${product.name} - Buy at ZANIA Kenya`}
        description={product.description?.slice(0, 155) || `Buy ${product.name} at best price in Kenya.`}
        image={product.image}
        url={productUrl}
        type="product"
      />
      <ProductStructuredData
        name={product.name}
        description={product.description}
        image={product.image}
        price={currentPrice}
        originalPrice={product.originalPrice}
        sku={dbProduct?.sku || undefined}
        brand={product.brand}
        rating={product.rating}
        reviewCount={product.reviews}
        inStock={isInStock}
        url={productUrl}
        category={product.category}
      />
      <BreadcrumbStructuredData items={[
        { name: 'Home', url: 'https://zania.co.ke' },
        { name: product.category || 'Products', url: `https://zania.co.ke/products/category/${encodeURIComponent(product.category || '')}` },
        { name: product.name, url: productUrl },
      ]} />
      <MarketplaceHeader />

      {/* Sticky Scroll Navigation */}
      <div
        ref={stickyNavRef}
        className={`fixed top-0 left-0 right-0 z-40 bg-card/98 backdrop-blur-xl border-b border-border/50 shadow-sm transition-all duration-300 ${
          showStickyNav ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Product summary row */}
          <div className="flex items-center gap-3 pt-2 pb-0.5">
            {product.image && product.image !== '/placeholder.svg' && (
              <img src={product.image} alt="" className="w-8 h-8 rounded-lg object-cover flex-shrink-0" />
            )}
            <p className="text-xs font-bold text-foreground truncate flex-1">{product.name}</p>
            <span className="text-xs font-black text-primary whitespace-nowrap">KSh {currentPrice.toLocaleString()}</span>
            <Button
              onClick={handleAddToCart}
              disabled={!isInStock}
              size="sm"
              className="hidden sm:flex h-7 rounded-lg text-xs font-bold px-3"
            >
              <ShoppingCart className="w-3 h-3 mr-1" />
              Add to Cart
            </Button>
          </div>
          {/* Tabs */}
          <div className="flex items-center gap-0.5 overflow-x-auto scrollbar-hide">
            {SECTION_IDS.map((sectionId) => (
              <button
                key={sectionId}
                onClick={() => scrollToSection(sectionId)}
                className={`relative whitespace-nowrap px-4 py-2.5 text-xs font-semibold transition-colors flex-shrink-0 ${
                  activeSection === sectionId
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {SECTION_LABELS[sectionId]}
                {activeSection === sectionId && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-primary rounded-full" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
      
      <div className="flex-1 pb-24 lg:pb-0">
        <div className="container mx-auto px-4 py-6 max-w-6xl">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-6">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => navigate('/products')}
              className="p-0 h-auto text-xs hover:text-primary"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1" />
              Products
            </Button>
            <span className="text-muted-foreground/40">/</span>
            <span>{product.category}</span>
            <span className="text-muted-foreground/40">/</span>
            <span className="text-foreground font-medium truncate max-w-[200px]">{product.name}</span>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
            {/* Image Gallery */}
            <div className="space-y-4">
              <div className="relative bg-card rounded-2xl overflow-hidden border border-border/30 shadow-sm">
                <div className="aspect-square flex items-center justify-center p-6 bg-muted/20">
                  {product.image && product.image !== '/placeholder.svg' ? (
                    <ImageZoom
                      src={product.images && product.images.length > 0 
                        ? (product.images[selectedImageIndex] || product.image)
                        : product.image
                      }
                      alt={product.name}
                      className="w-full h-full"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="text-center text-muted-foreground">
                        <Package className="w-16 h-16 mx-auto mb-2 opacity-30" />
                        <p className="text-sm">No image available</p>
                      </div>
                    </div>
                  )}
                  
                  {product.images && product.images.length > 1 && (
                    <>
                      <Button
                        variant="secondary"
                        size="icon"
                        className="absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-xl bg-card/90 backdrop-blur-sm hover:bg-card shadow-lg"
                        onClick={() => setSelectedImageIndex(selectedImageIndex > 0 ? selectedImageIndex - 1 : product.images!.length - 1)}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="secondary"
                        size="icon"
                        className="absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-xl bg-card/90 backdrop-blur-sm hover:bg-card shadow-lg"
                        onClick={() => setSelectedImageIndex(selectedImageIndex < product.images!.length - 1 ? selectedImageIndex + 1 : 0)}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                </div>

                {/* Badges */}
                <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                  {discountPercent > 0 && (
                    <Badge className="bg-primary text-primary-foreground font-black text-xs px-2.5 py-1 rounded-lg shadow-md border-0">
                      -{discountPercent}%
                    </Badge>
                  )}
                  {product.isNew && (
                    <Badge className="bg-emerald-500 text-white font-bold text-xs px-2.5 py-1 rounded-lg shadow-md border-0">
                      New
                    </Badge>
                  )}
                </div>
              </div>
              
              {/* Thumbnails */}
              {product.images && product.images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                  {product.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImageIndex(index)}
                      className={`aspect-square w-16 h-16 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 ${
                        selectedImageIndex === index ? 'border-primary shadow-md shadow-primary/20' : 'border-border/30 hover:border-primary/30'
                      }`}
                    >
                      <img src={image} alt={`${product.name} ${index + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="space-y-5">
              {/* Badges */}
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="secondary" className="rounded-lg font-semibold text-xs">{product.brand}</Badge>
                {product.isNew && <Badge className="bg-emerald-500/10 text-emerald-600 border-0 rounded-lg font-semibold text-xs">New Arrival</Badge>}
                {product.vendorName && (
                  <Badge variant="outline" className="rounded-lg font-medium text-xs gap-1">
                    <Store className="w-3 h-3" />
                    {product.vendorName}
                    {product.vendorVerified && <Check className="w-3 h-3 text-primary" />}
                  </Badge>
                )}
              </div>
              
              <h1 className="text-2xl md:text-3xl font-black tracking-tight leading-tight text-foreground">{product.name}</h1>
              
              {/* Rating — from real verified reviews */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(reviewStats.avg_rating)
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-muted-foreground/20'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground font-medium">
                  {reviewStats.review_count > 0
                    ? `${reviewStats.avg_rating} · ${reviewStats.review_count} verified review${reviewStats.review_count !== 1 ? 's' : ''}`
                    : 'No reviews yet'}
                </span>
              </div>

              {/* Price */}
              <div className="bg-card rounded-2xl p-5 border border-border/30 space-y-2">
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl md:text-4xl font-black text-foreground">
                    KSh {currentPrice.toLocaleString()}
                  </span>
                  {product.originalPrice && (
                    <span className="text-lg text-muted-foreground line-through font-medium">
                      KSh {product.originalPrice.toLocaleString()}
                    </span>
                  )}
                </div>
                {discountPercent > 0 && (
                  <p className="text-sm text-emerald-600 font-bold">
                    You save KSh {((product.originalPrice || 0) - product.price).toLocaleString()} ({discountPercent}% off)
                  </p>
                )}
                {variants.length > 1 && (
                  <p className="text-xs text-muted-foreground">Price varies by option</p>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Description</span>
                  <TranslateButton
                    text={product.description || ''}
                    onTranslated={(text) => setTranslatedDescription(text)}
                  />
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {translatedDescription || product.description}
                </p>
                {translatedDescription && (
                  <Button variant="ghost" size="sm" className="text-xs" onClick={() => setTranslatedDescription(null)}>
                    Show original
                  </Button>
                )}
              </div>

              {/* Variant Selector */}
              {variants.length > 0 && selectedVariant && (
                <div className="border-t border-b border-border/30 py-5">
                  <VariantSelector
                    variants={variants}
                    selectedVariant={selectedVariant}
                    onVariantChange={setSelectedVariant}
                  />
                </div>
              )}

              {/* Stock */}
              <div className="flex items-center gap-2.5">
                {isInStock ? (
                  <>
                    <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="text-sm text-emerald-600 font-semibold">In Stock</span>
                    {currentStock < 10 && (
                      <Badge variant="secondary" className="text-xs rounded-lg bg-amber-500/10 text-amber-600 border-0 font-semibold">
                        Only {currentStock} left!
                      </Badge>
                    )}
                  </>
                ) : (
                  <>
                    <div className="w-2.5 h-2.5 bg-destructive rounded-full" />
                    <span className="text-sm text-destructive font-semibold">Out of Stock</span>
                  </>
                )}
              </div>

              {/* Quantity & Actions */}
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-semibold text-foreground">Qty</span>
                  <div className="flex items-center bg-muted/50 rounded-xl overflow-hidden border border-border/30">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1}
                      className="h-10 w-10 rounded-none"
                    >
                      -
                    </Button>
                    <span className="px-5 py-2 font-bold text-sm tabular-nums">{quantity}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setQuantity(quantity + 1)}
                      disabled={!isInStock}
                      className="h-10 w-10 rounded-none"
                    >
                      +
                    </Button>
                  </div>
                </div>

                <div className="flex gap-2.5 flex-wrap">
                  {isInStock ? (
                    <Button
                      onClick={handleAddToCart}
                      className="flex-1 min-w-[140px] h-12 rounded-xl font-bold text-sm bg-accent hover:bg-accent/90 text-accent-foreground shadow-lg shadow-accent/25 hover:shadow-xl hover:shadow-accent/30 transition-all"
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      Add to Cart
                    </Button>
                  ) : (
                    <Button
                      onClick={handleNotifyWhenInStock}
                      disabled={isSubscribingNotify}
                      variant="secondary"
                      className="flex-1 min-w-[140px] h-12 rounded-xl font-bold text-sm"
                    >
                      <Bell className="w-4 h-4 mr-2" />
                      {isSubscribingNotify ? 'Setting up...' : 'Notify When In Stock'}
                    </Button>
                  )}
                  
                  <a
                    href={`https://wa.me/254725333337?text=${encodeURIComponent(`Hi ZANIA, I am interested in ${product.name} (KSh ${currentPrice.toLocaleString()}). Is it available?`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-[140px]"
                  >
                    <Button
                      variant="outline"
                      className="w-full h-12 rounded-xl font-bold text-sm border-emerald-500/30 text-emerald-600 hover:bg-emerald-50 hover:border-emerald-500"
                    >
                      <MessageCircle className="w-4 h-4 mr-2" />
                      WhatsApp Order
                    </Button>
                  </a>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleAddToWishlist} className="rounded-xl h-10 px-4">
                    <Heart className={`w-4 h-4 ${isInWishlist(product.id) ? 'fill-red-500 text-red-500' : ''}`} />
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => addToCompare(product.id)}
                    className={`rounded-xl h-10 px-4 ${isInCompare(product.id) ? 'border-primary text-primary bg-primary/5' : ''}`}
                  >
                    <Scale className="w-4 h-4" />
                  </Button>
                  <ShareButton
                    title={product.name}
                    url={`${window.location.origin}/product/${product.id}`}
                    description={`Check out ${product.name} at KSh ${product.price.toLocaleString()}!`}
                    image={product.image}
                    variant="outline"
                  />
                </div>
              </div>

              {/* Trust Signals */}
              <ProductTrustBar
                brand={product.brand}
                warranty={(dbProduct as any)?.warranty || undefined}
                isInStock={isInStock}
              />
            </div>
          </div>

          {/* Nav trigger - when this leaves viewport, sticky nav appears */}
          <div ref={navTriggerRef} className="h-px" />

          {/* OVERVIEW Section */}
          <section
            ref={(el) => { sectionRefs.current.overview = el; }}
            id="overview"
            className="mt-10 scroll-mt-20"
          >
            <h2 className="text-xl font-black mb-4 text-foreground">Overview</h2>
            <div className="bg-card rounded-2xl p-6 border border-border/30 space-y-4">
              <p className="text-sm text-muted-foreground leading-relaxed">
                {translatedDescription || product.description || 'No description available.'}
              </p>
              {product.features.length > 0 && (
                <div>
                  <h4 className="text-sm font-bold mb-3 text-foreground">Key Highlights</h4>
                  <ul className="space-y-2">
                    {product.features.slice(0, 4).map((f, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Check className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>

          {/* SPECIFICATIONS Section */}
          <section
            ref={(el) => { sectionRefs.current.specifications = el; }}
            id="specifications"
            className="mt-10 scroll-mt-20"
          >
            <h2 className="text-xl font-black mb-4 text-foreground">Specifications</h2>
            <div className="bg-card rounded-2xl overflow-hidden border border-border/30">
              <table className="w-full">
                <tbody>
                  {[
                    ['Brand', product.brand],
                    ['Category', product.category],
                    ['Model', product.name],
                    ...((dbProduct as any)?.warranty ? [['Warranty', (dbProduct as any).warranty]] : [['Warranty', '1 Year Manufacturer Warranty']]),
                    ...((dbProduct as any)?.weight ? [['Weight', `${(dbProduct as any).weight} kg`]] : []),
                    ...((dbProduct as any)?.dimensions ? [['Dimensions', (dbProduct as any).dimensions]] : []),
                    ...Object.entries(((dbProduct as any)?.specs as Record<string, string>) || {}).map(([k, v]) => [k, String(v)]),
                    ['Condition', 'Brand New'],
                    ['Availability', isInStock ? 'In Stock' : 'Out of Stock'],
                  ].filter(([_, val]) => val).map(([key, val], i) => (
                    <tr key={key} className={i % 2 === 0 ? 'bg-muted/20' : ''}>
                      <td className="px-5 py-3.5 font-semibold text-sm text-foreground/70 w-1/3">{key}</td>
                      <td className="px-5 py-3.5 text-sm text-foreground">{val}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* FEATURES Section */}
          <section
            ref={(el) => { sectionRefs.current.features = el; }}
            id="features"
            className="mt-10 scroll-mt-20"
          >
            <h2 className="text-xl font-black mb-4 text-foreground">Features</h2>
            <div className="bg-card rounded-2xl p-6 border border-border/30">
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {product.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-3 p-3 bg-muted/20 rounded-xl">
                    <div className="w-5 h-5 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="w-3 h-3 text-primary" />
                    </div>
                    <span className="text-sm text-foreground/80">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
            {/* Q&A under features */}
            <div className="mt-6 bg-card rounded-2xl p-6 border border-border/30">
              <ProductQA productId={product.id} />
            </div>
          </section>

          {/* EXPLORE Section — Image & Media Gallery */}
          <section
            ref={(el) => { sectionRefs.current.explore = el; }}
            id="explore"
            className="mt-10 scroll-mt-20"
          >
            <h2 className="text-xl font-black mb-4 text-foreground">Explore</h2>
            <div className="bg-card rounded-2xl p-6 border border-border/30">
              {product.images && product.images.length > 1 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {product.images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => { setSelectedImageIndex(i); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                      className="aspect-square rounded-xl overflow-hidden border border-border/30 hover:border-accent/50 hover:shadow-lg transition-all group"
                    >
                      <img src={img} alt={`${product.name} view ${i + 1}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="text-sm font-medium">More images & videos coming soon</p>
                  <p className="text-xs mt-1">Check back for detailed product media</p>
                </div>
              )}
            </div>
          </section>

          {/* REVIEWS Section */}
          <section
            ref={(el) => { sectionRefs.current.reviews = el; }}
            id="reviews"
            className="mt-10 scroll-mt-20"
          >
            <h2 className="text-xl font-black mb-4 text-foreground">Reviews</h2>
            <EnhancedReviewsList productId={product.id} />
          </section>

          {/* Frequently Bought Together */}
          <div className="mt-10">
            <FrequentlyBoughtTogether
              productId={product.id}
              category={product.category}
              currentPrice={currentPrice}
            />
          </div>

          {/* Customers Also Bought */}
          <div className="mt-10">
            <CustomersAlsoBought productId={product.id} category={product.category} />
          </div>

          {/* Recently Viewed */}
          <div className="mt-10">
            <RecentlyViewed />
          </div>
        </div>


      </div>

      {/* Sticky Mobile Add to Cart Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-card/98 backdrop-blur-xl border-t border-border/50 shadow-[0_-4px_20px_rgba(0,0,0,0.1)] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-xs text-muted-foreground truncate">{product.name}</p>
            <p className="text-lg font-black text-foreground">KSh {currentPrice.toLocaleString()}</p>
          </div>
          {isInStock ? (
            <Button
              onClick={handleAddToCart}
              className="h-11 px-6 rounded-xl font-bold text-sm bg-accent hover:bg-accent/90 text-accent-foreground shadow-lg shadow-accent/25"
            >
              <ShoppingCart className="w-4 h-4 mr-2" />
              Add to Cart
            </Button>
          ) : (
            <Button
              onClick={handleNotifyWhenInStock}
              disabled={isSubscribingNotify}
              variant="secondary"
              className="h-11 px-6 rounded-xl font-bold text-sm"
            >
              <Bell className="w-4 h-4 mr-2" />
              Notify Me
            </Button>
          )}
        </div>
      </div>

      <Footer />
      <MarketplaceBottomNav />
    </div>
  );
};

export default ProductDetailPage;
