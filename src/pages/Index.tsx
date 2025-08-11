
import React from 'react';
import { StructuredData } from '@/components/SEO/StructuredData';
import { PerformanceMonitor } from '@/components/Performance/PerformanceMonitor';
import { WebVitals } from '@/components/Performance/WebVitals';
import Header from '@/components/Header';
import MicrolessHero from '@/components/MicrolessHero';
import PromotionalBanners from '@/components/PromotionalBanners';
import FlashDeals from '@/components/FlashDeals';
import HorizontalScrollingProducts from '@/components/HorizontalScrollingProducts';
import SponsoredProducts from '@/components/SponsoredProducts';
import BrandDay from '@/components/BrandDay';
import PriceDrop from '@/components/PriceDrop';
import DigitalDenCategoryShowcase from '@/components/DigitalDenCategoryShowcase';
import FeaturedProducts from '@/components/FeaturedProducts';
import BrandShowcase from '@/components/BrandShowcase';
import PaymentMethods from '@/components/PaymentMethods';
import DeliveryCalculator from '@/components/DeliveryCalculator';
import WhyChooseUs from '@/components/WhyChooseUs';
import LiveChat from '@/components/LiveChat';
import Footer from '@/components/Footer';

const Index = () => {
  const websiteSchema = {
    name: 'Digital Den',
    description: 'Your premium electronics store with the best deals on smartphones, laptops, gaming gear and more.',
    url: 'https://digitalden.com',
  };

  return (
    <div className="min-h-screen">
      <StructuredData type="WebSite" data={websiteSchema} />
      <PerformanceMonitor />
      <WebVitals />
      <Header />
      <MicrolessHero />
      <PromotionalBanners />
      <FlashDeals />
      <HorizontalScrollingProducts />
      <SponsoredProducts />
      <BrandDay />
      <PriceDrop />
      <DigitalDenCategoryShowcase />
      <FeaturedProducts />
      <BrandShowcase />
      <PaymentMethods />
      <DeliveryCalculator />
      <WhyChooseUs />
      <Footer />
      <LiveChat />
    </div>
  );
};

export default Index;
