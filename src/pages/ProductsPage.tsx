import React from 'react';
import Header from '@/components/Header';
import ProductGrid from '@/components/Products/ProductGrid';
import Footer from '@/components/Footer';

const ProductsPage = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <ProductGrid />
      <Footer />
    </div>
  );
};

export default ProductsPage;