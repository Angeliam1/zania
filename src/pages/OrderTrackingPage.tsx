import React from 'react';
import Header from '@/components/Header';
import OrderTrackingSystem from '@/components/Orders/OrderTrackingSystem';
import WhatsAppButton from '@/components/LiveChat/WhatsAppButton';

import Footer from '@/components/Footer';
import { useLanguage } from '@/context/LanguageContext';

const OrderTrackingPage = () => {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2 font-heading">
            {t('orders.track')}
          </h1>
          <p className="text-muted-foreground">
            Track your orders and get real-time updates on delivery status
          </p>
        </div>
        <OrderTrackingSystem />
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default OrderTrackingPage;