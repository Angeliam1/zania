
import React from 'react';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import PromotionalBanners from '@/components/PromotionalBanners';
import FlashDeals from '@/components/FlashDeals';
import VideoScrollingProducts from '@/components/VideoScrollingProducts';
import DigitalDenCategoryShowcase from '@/components/DigitalDenCategoryShowcase';
import FeaturedProducts from '@/components/FeaturedProducts';
import BrandShowcase from '@/components/BrandShowcase';
import PaymentMethods from '@/components/PaymentMethods';
import DeliveryCalculator from '@/components/DeliveryCalculator';
import WhyChooseUs from '@/components/WhyChooseUs';
import LiveChat from '@/components/LiveChat';
import Footer from '@/components/Footer';

const Index = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <Hero />
      <PromotionalBanners />
      <FlashDeals />
      <VideoScrollingProducts />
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
