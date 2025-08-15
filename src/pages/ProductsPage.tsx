import React from 'react';
import Header from '@/components/Header';
import SimpleProductGrid from '@/components/Products/SimpleProductGrid';
import LiveChatWidget from '@/components/LiveChat/LiveChatWidget';
import Footer from '@/components/Footer';

const ProductsPage = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <SimpleProductGrid />
      <Footer />
      <LiveChatWidget />
    </div>
  );
};

export default ProductsPage;