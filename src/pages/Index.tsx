
import React from 'react';
import { StructuredData } from '@/components/SEO/StructuredData';
import { PerformanceMonitor } from '@/components/Performance/PerformanceMonitor';
import { WebVitals } from '@/components/Performance/WebVitals';
import Header from '@/components/Header';
import DigitalDenHero from '@/components/DigitalDenHero';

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
    description: 'Premium electronics store in Kenya. Best deals on smartphones, laptops, gaming gear and tech accessories with fast delivery.',
    url: 'https://digitalden.com',
  };

  return (
    <div className="min-h-screen">
      <StructuredData type="WebSite" data={websiteSchema} />
      <PerformanceMonitor />
      <WebVitals />
      <Header />
      <DigitalDenHero />
      <FlashDeals />
      <HorizontalScrollingProducts />
      <FeaturedProducts />
      <BrandShowcase />
      <PaymentMethods />
      <WhyChooseUs />
      <Footer />
      <LiveChat />
    </div>
  );
};

export default Index;
