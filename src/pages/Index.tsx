import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SimpleProductGrid from '@/components/Products/SimpleProductGrid';
import WhatsAppButton from '@/components/LiveChat/WhatsAppButton';
import SEOHead from '@/components/SEO/SEOHead';
import BannerCarousel from '@/components/BannerCarousel';
import CategoryScrollRow from '@/components/CategoryScrollRow';
import TrustStrip from '@/components/TrustStrip';

const Index = () => {
  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <SEOHead 
        title="Digital Den - Your Tech Sanctuary in Kenya"
        description="Shop authentic electronics, home appliances, and bedding at Digital Den. Fast delivery across Kenya with 100% genuine products and competitive prices."
        keywords="electronics store Kenya, smartphones, laptops, home appliances, bedding, authentic products, free delivery Kenya"
        url="https://digitalden.co.ke"
      />
      <Header />
      
      {/* Banner Carousel */}
      <BannerCarousel />
      
      {/* Category Scroll Row */}
      <CategoryScrollRow />
      
      {/* Trust Strip */}
      <TrustStrip />
      
      {/* Products Feed - No heading, immediate display */}
      <SimpleProductGrid />

      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default Index;
