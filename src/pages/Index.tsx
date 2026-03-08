import React from 'react';
import KilimallHeader from '@/components/Kilimall/KilimallHeader';
import HeroSlider from '@/components/Kilimall/HeroSlider';
import IconGrid from '@/components/Kilimall/IconGrid';
import FlashSaleSection from '@/components/Kilimall/FlashSaleSection';
import KilimallProductGrid from '@/components/Kilimall/KilimallProductGrid';
import KilimallBottomNav from '@/components/Kilimall/KilimallBottomNav';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/LiveChat/WhatsAppButton';
import SEOHead from '@/components/SEO/SEOHead';
import RecentlyViewed from '@/components/RecentlyViewed';
import AIChatWidget from '@/components/AIChat/AIChatWidget';
import LoyaltyWidget from '@/components/Loyalty/LoyaltyWidget';
import TrustBanner from '@/components/Homepage/TrustBanner';
import CategoriesShowcase from '@/components/Homepage/CategoriesShowcase';
import BestSellers from '@/components/Homepage/BestSellers';
import MembershipDeals from '@/components/Homepage/MembershipDeals';
import HomepageNewsletter from '@/components/Homepage/HomepageNewsletter';

const Index = () => {
  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <SEOHead 
        title="Digital Den - The Home of Electronics in Kenya"
        description="Shop authentic electronics, home appliances, and bedding at Digital Den. Fast 1-3 day delivery across Kenya with 100% genuine products and competitive prices."
        keywords="electronics store Kenya, smartphones, laptops, home appliances, bedding, authentic products, fast delivery Kenya"
        url="https://digitalden.co.ke"
      />
      
      <KilimallHeader />
      <HeroSlider />
      <TrustBanner />
      <IconGrid />
      <CategoriesShowcase />
      
      {/* Loyalty Widget */}
      <LoyaltyWidget />
      
      <FlashSaleSection />
      <BestSellers />
      <RecentlyViewed />
      <MembershipDeals />
      <KilimallProductGrid />
      <HomepageNewsletter />
      <Footer />
      
      {/* AI Chat Widget */}
      <AIChatWidget />
      
      {/* WhatsApp Button */}
      <WhatsAppButton />
      
      <KilimallBottomNav />
    </div>
  );
};

export default Index;
