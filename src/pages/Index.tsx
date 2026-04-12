import React, { lazy, Suspense } from 'react';
import MarketplaceHeader from '@/components/Marketplace/MarketplaceHeader';
import HeroWithPromos from '@/components/Marketplace/HeroWithPromos';
import CategorySidebar from '@/components/Marketplace/CategorySidebar';
import MarketplaceBottomNav from '@/components/Marketplace/MarketplaceBottomNav';
import Footer from '@/components/Footer';
import SEOHead from '@/components/SEO/SEOHead';
import { StructuredData } from '@/components/SEO/StructuredData';
import { LazyLoadSection } from '@/components/Performance/LazyLoadSection';
import { Skeleton } from '@/components/ui/skeleton';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { convertDatabaseProductToProduct } from '@/utils/productUtils';
import { TrendingUp, Award, ThumbsUp, Sparkles, Flame, Star } from 'lucide-react';

const TrustStrip = lazy(() => import('@/components/Homepage/TrustStrip'));
const FlashSaleBar = lazy(() => import('@/components/Marketplace/FlashSaleBar'));
const ProductSection = lazy(() => import('@/components/Marketplace/ProductSection'));
const CategoriesShowcase = lazy(() => import('@/components/Marketplace/CategoriesShowcase'));
const HowItWorks = lazy(() => import('@/components/Homepage/HowItWorks'));
const VendorHighlights = lazy(() => import('@/components/Homepage/VendorHighlights'));
const BrandShowcase = lazy(() => import('@/components/Homepage/BrandShowcase'));
const TrustBanner = lazy(() => import('@/components/Homepage/TrustBanner'));
const RecentlyViewed = lazy(() => import('@/components/RecentlyViewed'));
const HomepageNewsletter = lazy(() => import('@/components/Homepage/HomepageNewsletter'));
const AIChatWidget = lazy(() => import('@/components/AIChat/AIChatWidget'));
const WhatsAppButton = lazy(() => import('@/components/LiveChat/WhatsAppButton'));

const SectionSkeleton = () => (
  <div className="mt-3">
    <Skeleton className="h-8 w-40 mb-2 rounded-lg" />
    <div className="flex gap-2 overflow-hidden">
      {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-52 w-[160px] rounded-xl shrink-0" />)}
    </div>
  </div>
);

const LazySection = ({ children }: { children: React.ReactNode }) => (
  <LazyLoadSection fallback={<SectionSkeleton />}>
    <Suspense fallback={<SectionSkeleton />}>{children}</Suspense>
  </LazyLoadSection>
);

const Index = () => {
  const { products } = useDatabaseProducts();
  const allProducts = products.map(convertDatabaseProductToProduct);

  const trending = [...allProducts].sort((a, b) => (b.rating || 0) - (a.rating || 0));
  const bestSellers = [...allProducts].sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
  const recommended = allProducts.filter(p => p.originalPrice && p.originalPrice > p.price);
  const newArrivals = [...allProducts].slice().reverse();
  const topRated = [...allProducts].filter(p => (p.rating || 0) >= 4).sort((a, b) => (b.rating || 0) - (a.rating || 0));

  return (
    <div className="min-h-screen bg-muted/40 pb-16 md:pb-0">
      <SEOHead
        title="ZANIA - Your Smart Marketplace in Kenya"
        description="Shop authentic electronics, home appliances, and bedding at ZANIA. Fast 1-3 day delivery across Kenya with 100% genuine products."
        keywords="electronics Kenya, smartphones, laptops, home appliances, ZANIA"
        url="https://zania.co.ke"
      />
      <StructuredData type="WebSite" data={{ name: 'ZANIA', url: 'https://zania.co.ke' }} />

      <MarketplaceHeader />

      {/* Mobile: edge-to-edge, no side padding */}
      <div className="md:hidden">
        <Suspense fallback={null}><TrustStrip /></Suspense>
        <div className="px-2">
          <HeroWithPromos />
          <LazySection><CategoriesShowcase /></LazySection>
          <LazySection><FlashSaleBar /></LazySection>
          <LazySection>
            <ProductSection title="Trending Now" products={trending} viewAllLink="/products" icon={<TrendingUp className="w-4 h-4 text-accent" />} />
          </LazySection>
          <LazySection>
            <ProductSection title="Best Sellers" products={bestSellers} viewAllLink="/products" icon={<Award className="w-4 h-4 text-accent" />} />
          </LazySection>
          <LazySection>
            <ProductSection title="Hot Deals" products={recommended.length > 0 ? recommended : allProducts} viewAllLink="/deals" icon={<Flame className="w-4 h-4 text-destructive" />} />
          </LazySection>
          <LazySection>
            <ProductSection title="Recommended" products={recommended.length > 0 ? recommended : allProducts} viewAllLink="/products" icon={<ThumbsUp className="w-4 h-4 text-accent" />} />
          </LazySection>
          <LazySection>
            <ProductSection title="Top Rated" products={topRated.length > 0 ? topRated : allProducts} viewAllLink="/products" icon={<Star className="w-4 h-4 text-warning" />} />
          </LazySection>
          <LazySection>
            <ProductSection title="New Arrivals" products={newArrivals} viewAllLink="/products" icon={<Sparkles className="w-4 h-4 text-accent" />} />
          </LazySection>
          <LazySection><RecentlyViewed /></LazySection>
          <LazySection><TrustBanner /></LazySection>
        </div>
      </div>

      {/* Desktop: standard layout with sidebar */}
      <div className="hidden md:block">
        <Suspense fallback={null}><TrustStrip /></Suspense>
        <div className="max-w-[1280px] mx-auto px-4 flex gap-3 mt-3">
          <CategorySidebar />
          <div className="flex-1 min-w-0">
            <HeroWithPromos />
            <LazySection><CategoriesShowcase /></LazySection>
            <LazySection><FlashSaleBar /></LazySection>
            <LazySection>
              <ProductSection title="Trending Now" products={trending} viewAllLink="/products" icon={<TrendingUp className="w-4 h-4 text-accent" />} />
            </LazySection>
            <LazySection>
              <ProductSection title="Best Sellers" products={bestSellers} viewAllLink="/products" icon={<Award className="w-4 h-4 text-accent" />} />
            </LazySection>
            <LazySection>
              <ProductSection title="Hot Deals" products={recommended.length > 0 ? recommended : allProducts} viewAllLink="/deals" icon={<Flame className="w-4 h-4 text-destructive" />} />
            </LazySection>
            <LazySection><HowItWorks /></LazySection>
            <LazySection>
              <ProductSection title="Recommended For You" products={recommended.length > 0 ? recommended : allProducts} viewAllLink="/products" icon={<ThumbsUp className="w-4 h-4 text-accent" />} />
            </LazySection>
            <LazySection><VendorHighlights /></LazySection>
            <LazySection>
              <ProductSection title="Top Rated" products={topRated.length > 0 ? topRated : allProducts} viewAllLink="/products" icon={<Star className="w-4 h-4 text-warning" />} />
            </LazySection>
            <LazySection>
              <ProductSection title="New Arrivals" products={newArrivals} viewAllLink="/products" icon={<Sparkles className="w-4 h-4 text-accent" />} />
            </LazySection>
            <LazySection><BrandShowcase /></LazySection>
            <LazySection><RecentlyViewed /></LazySection>
            <LazySection><TrustBanner /></LazySection>
            <LazySection><HomepageNewsletter /></LazySection>
          </div>
        </div>
        <Footer />
      </div>

      <Suspense fallback={null}><AIChatWidget /></Suspense>
      <Suspense fallback={null}><WhatsAppButton /></Suspense>
      <MarketplaceBottomNav />
    </div>
  );
};

export default Index;
