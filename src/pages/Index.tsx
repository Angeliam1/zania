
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
import ProductRecommendations from '@/components/ProductRecommendations';
import LiveChatWidget from '@/components/LiveChat/LiveChatWidget';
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
        
        {/* AI-Powered Product Recommendations */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <ProductRecommendations title="Recommended for You" showTitle={true} />
          </div>
        </section>
        
        <Footer />
      <LiveChatWidget />
    </div>
  );
};

export default Index;
