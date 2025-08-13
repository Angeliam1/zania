import React from 'react';
import Header from '@/components/Header';
import ProductGrid from '@/components/Products/ProductGrid';
import LiveChatWidget from '@/components/LiveChat/LiveChatWidget';
import Footer from '@/components/Footer';

const ProductsPage = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <ProductGrid />
      <Footer />
      <LiveChatWidget />
    </div>
  );
};

export default ProductsPage;