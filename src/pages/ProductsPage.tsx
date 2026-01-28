import React from 'react';
import Header from '@/components/Header';
import ProductGrid from '@/components/Products/ProductGrid';
import WhatsAppButton from '@/components/LiveChat/WhatsAppButton';
import Footer from '@/components/Footer';

const ProductsPage = () => {
  return (
    <div className="min-h-screen pb-safe-bottom">
      <Header />
      <ProductGrid />
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default ProductsPage;