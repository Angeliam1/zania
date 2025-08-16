import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SimpleProductGrid from '@/components/Products/SimpleProductGrid';
import LiveChatWidget from '@/components/LiveChat/LiveChatWidget';
import { CategoryPageSEO } from '@/components/SEO/CategoryPageSEO';

const PhonesPage = () => {
  const phoneBrands = ['Samsung', 'Apple', 'Tecno', 'Infinix', 'Huawei', 'Oppo', 'Vivo'];
  
  return (
    <div className="min-h-screen bg-background">
      <CategoryPageSEO 
        categoryName="Smartphones & Mobile Phones"
        description="Shop latest smartphones in Kenya. Samsung Galaxy, iPhone, Tecno, Infinix at best prices."
        brands={phoneBrands}
      />
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">
            Smartphones Kenya - Samsung, iPhone, Tecno & More
          </h1>
          <p className="text-lg text-muted-foreground">
            Shop latest smartphones in Kenya. Best deals on Samsung Galaxy, iPhone, Tecno, 
            Infinix phones and accessories. Genuine products with warranty and fast delivery.
          </p>
        </div>
        
        <SimpleProductGrid />
      </main>
      
      <Footer />
      <LiveChatWidget />
    </div>
  );
};

export default PhonesPage;