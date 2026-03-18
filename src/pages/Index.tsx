import React, { lazy, Suspense } from 'react';
import KilimallHeader from '@/components/Kilimall/KilimallHeader';
import HeroSlider from '@/components/Kilimall/HeroSlider';
import KilimallBottomNav from '@/components/Kilimall/KilimallBottomNav';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/LiveChat/WhatsAppButton';
import SEOHead from '@/components/SEO/SEOHead';
import { StructuredData } from '@/components/SEO/StructuredData';
import CategoriesShowcase from '@/components/Homepage/CategoriesShowcase';
import { LazyLoadSection } from '@/components/Performance/LazyLoadSection';
import { Skeleton } from '@/components/ui/skeleton';

const FlashSaleSection = lazy(() => import('@/components/Kilimall/FlashSaleSection'));
const ProductSectionsRow = lazy(() => import('@/components/Homepage/ProductSectionsRow'));
const BrandShowcase = lazy(() => import('@/components/Homepage/BrandShowcase'));
const RecentlyViewed = lazy(() => import('@/components/RecentlyViewed'));
const KilimallProductGrid = lazy(() => import('@/components/Kilimall/KilimallProductGrid'));
const HomepageNewsletter = lazy(() => import('@/components/Homepage/HomepageNewsletter'));
const TrustBanner = lazy(() => import('@/components/Homepage/TrustBanner'));
const AIChatWidget = lazy(() => import('@/components/AIChat/AIChatWidget'));

const SectionSkeleton = () => (
  <div className="max-w-7xl mx-auto px-4 py-6 space-y-3">
    <Skeleton className="h-5 w-40" />
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-44 rounded-xl" />)}
    </div>
  </div>
);

const LazySection = ({ children }: { children: React.ReactNode }) => (
  <LazyLoadSection fallback={<SectionSkeleton />}>
    <Suspense fallback={<SectionSkeleton />}>{children}</Suspense>
  </LazyLoadSection>
);

const Index = () => {
  return (
    <div className="min-h-screen bg-muted/30 pb-24 md:pb-0">
      <SEOHead
        title="ZANIA - Your Smart Marketplace in Kenya"
        description="Shop authentic electronics, home appliances, and bedding at ZANIA. Fast 1-3 day delivery across Kenya with 100% genuine products and competitive prices."
        keywords="electronics store Kenya, smartphones, laptops, home appliances, bedding, authentic products, fast delivery Kenya, ZANIA"
        url="https://zania.co.ke"
      />
      <StructuredData type="WebSite" data={{ name: 'ZANIA', url: 'https://zania.co.ke' }} />

      <KilimallHeader />
      <HeroSlider />
      <CategoriesShowcase />

      <LazySection><FlashSaleSection /></LazySection>
      <LazySection><ProductSectionsRow /></LazySection>
      <LazySection><BrandShowcase /></LazySection>
      <LazySection><RecentlyViewed /></LazySection>
      <LazySection><TrustBanner /></LazySection>
      <LazySection><HomepageNewsletter /></LazySection>
      <LazySection><KilimallProductGrid /></LazySection>

      <Footer />
      <Suspense fallback={null}><AIChatWidget /></Suspense>
      <WhatsAppButton />
      <KilimallBottomNav />
    </div>
  );
};

export default Index;
