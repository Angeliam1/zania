import React from 'react';
import MarketplaceHeader from '@/components/Marketplace/MarketplaceHeader';
import MarketplaceBottomNav from '@/components/Marketplace/MarketplaceBottomNav';
import ProductGrid from '@/components/Products/ProductGrid';
import WhatsAppButton from '@/components/LiveChat/WhatsAppButton';
import Footer from '@/components/Footer';

const ProductsPage = () => {
  return (
    <div className="min-h-screen pb-16 md:pb-0">
      <MarketplaceHeader />
      <ProductGrid />
      <Footer />
      <WhatsAppButton />
      <MarketplaceBottomNav />
    </div>
  );
};

export default ProductsPage;