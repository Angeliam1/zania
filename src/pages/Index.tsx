import React from 'react';
import KilimallHeader from '@/components/Kilimall/KilimallHeader';
import HeroSlider from '@/components/Kilimall/HeroSlider';
import IconGrid from '@/components/Kilimall/IconGrid';
import KilimallBottomNav from '@/components/Kilimall/KilimallBottomNav';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/LiveChat/WhatsAppButton';
import SEOHead from '@/components/SEO/SEOHead';
import AIChatWidget from '@/components/AIChat/AIChatWidget';
import TrustBanner from '@/components/Homepage/TrustBanner';
import CategoriesShowcase from '@/components/Homepage/CategoriesShowcase';
import { LazyLoadSection } from '@/components/Performance/LazyLoadSection';
import { Skeleton } from '@/components/ui/skeleton';

// Lazy-loaded below-the-fold sections
import FlashSaleSection from '@/components/Kilimall/FlashSaleSection';
import BestSellers from '@/components/Homepage/BestSellers';
import TrendingProducts from '@/components/Homepage/TrendingProducts';
import RecentlyViewed from '@/components/RecentlyViewed';
import MembershipDeals from '@/components/Homepage/MembershipDeals';
import KilimallProductGrid from '@/components/Kilimall/KilimallProductGrid';
import HomepageNewsletter from '@/components/Homepage/HomepageNewsletter';
import LoyaltyWidget from '@/components/Loyalty/LoyaltyWidget';

const SectionSkeleton = () => (
  <div className="max-w-7xl mx-auto px-4 py-8 space-y-4">
    <Skeleton className="h-6 w-48" />
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-48 rounded-2xl" />)}
    </div>
  </div>
);

const Index = () => {
  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <SEOHead 
        title="ZANIA - Your Smart Marketplace in Kenya"
        description="Shop authentic electronics, home appliances, and bedding at ZANIA. Fast 1-3 day delivery across Kenya with 100% genuine products and competitive prices."
        keywords="electronics store Kenya, smartphones, laptops, home appliances, bedding, authentic products, fast delivery Kenya, ZANIA"
        url="https://zania.co.ke"
      />
      
      {/* Above the fold - loaded immediately */}
      <KilimallHeader />
      <HeroSlider />
      <TrustBanner />
      <IconGrid />
      <CategoriesShowcase />
      
      {/* Below the fold - lazy loaded as user scrolls */}
      <LazyLoadSection fallback={<SectionSkeleton />}>
        <FlashSaleSection />
      </LazyLoadSection>

      <LazyLoadSection fallback={<SectionSkeleton />}>
        <TrendingProducts />
      </LazyLoadSection>

      <LazyLoadSection fallback={<SectionSkeleton />}>
        <BestSellers />
      </LazyLoadSection>

      <LazyLoadSection fallback={<SectionSkeleton />}>
        <LoyaltyWidget />
      </LazyLoadSection>

      <LazyLoadSection fallback={<SectionSkeleton />}>
        <RecentlyViewed />
      </LazyLoadSection>

      <LazyLoadSection fallback={<SectionSkeleton />}>
        <MembershipDeals />
      </LazyLoadSection>

      <LazyLoadSection fallback={<SectionSkeleton />}>
        <KilimallProductGrid />
      </LazyLoadSection>

      <LazyLoadSection fallback={<SectionSkeleton />}>
        <HomepageNewsletter />
      </LazyLoadSection>

      <Footer />
      <AIChatWidget />
      <WhatsAppButton />
      <KilimallBottomNav />
    </div>
  );
};

export default Index;

