import React from 'react';
import Header from '@/components/Header';
import OrderTracking from '@/components/Orders/OrderTracking';
import Footer from '@/components/Footer';

const OrdersPage = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <OrderTracking />
      <Footer />
    </div>
  );
};

export default OrdersPage;