
import React from 'react';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import CategoryShowcase from '@/components/CategoryShowcase';
import FeaturedProducts from '@/components/FeaturedProducts';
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
      <CategoryShowcase />
      <FeaturedProducts />
      <PaymentMethods />
      <DeliveryCalculator />
      <WhyChooseUs />
      <Footer />
      <LiveChat />
    </div>
  );
};

export default Index;
