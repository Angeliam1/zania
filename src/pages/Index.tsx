
import React from 'react';
import { StructuredData } from '@/components/SEO/StructuredData';
import { PerformanceMonitor } from '@/components/Performance/PerformanceMonitor';
import { WebVitals } from '@/components/Performance/WebVitals';
import Header from '@/components/Header';
import DigitalDenHero from '@/components/DigitalDenHero';
import FeaturedProducts from '@/components/FeaturedProducts';
import BrandShowcase from '@/components/BrandShowcase';
import PaymentMethods from '@/components/PaymentMethods';
import WhyChooseUs from '@/components/WhyChooseUs';
import LiveChat from '@/components/LiveChat';
import LiveChatWidget from '@/components/LiveChat/LiveChatWidget';
import ProductRecommendations from '@/components/ProductRecommendations';
import Footer from '@/components/Footer';

const Index = () => {
  const websiteSchema = {
    name: 'Digital Den',
    description: 'Premium electronics store in Kenya. Best deals on smartphones, laptops, gaming gear and tech accessories with fast delivery.',
    url: 'https://digitalden.com',
  };

  return (
    <div className="min-h-screen bg-white">
      <StructuredData type="WebSite" data={websiteSchema} />
      <PerformanceMonitor />
      <WebVitals />
      <Header />
      <DigitalDenHero />
      <FeaturedProducts />
      <ProductRecommendations title="Trending Products" showTitle={true} />
      <BrandShowcase />
      <WhyChooseUs />
      <PaymentMethods />
      <Footer />
      <LiveChatWidget />
    </div>
  );
};

export default Index;
