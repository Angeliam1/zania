import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SimpleProductGrid from '@/components/Products/SimpleProductGrid';
import LiveChatWidget from '@/components/LiveChat/LiveChatWidget';
import { CategoryPageSEO } from '@/components/SEO/CategoryPageSEO';

const AppliancesPage = () => {
  const applianceBrands = ['Samsung', 'LG', 'Whirlpool', 'Bosch', 'Electrolux', 'Ramtons'];
  
  return (
    <div className="min-h-screen bg-background">
      <CategoryPageSEO 
        categoryName="Home Appliances & Dispensers"
        description="Shop home appliances in Kenya. Water dispensers, refrigerators, washing machines at best prices."
        brands={applianceBrands}
      />
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">
            Home Appliances Kenya - Dispensers, Refrigerators & More
          </h1>
          <p className="text-lg text-muted-foreground">
            Shop premium home appliances in Kenya. Water dispensers, refrigerators, washing machines, 
            kitchen appliances from top brands. Best prices with fast delivery nationwide.
          </p>
        </div>
        
        <SimpleProductGrid />
      </main>
      
      <Footer />
      <LiveChatWidget />
    </div>
  );
};

export default AppliancesPage;