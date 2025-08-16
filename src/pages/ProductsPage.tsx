import React from 'react';
import Header from '@/components/Header';
import SimpleProductGrid from '@/components/Products/SimpleProductGrid';

import Footer from '@/components/Footer';

const ProductsPage = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <SimpleProductGrid />
      <Footer />
    </div>
  );
};

export default ProductsPage;