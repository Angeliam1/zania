import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SimpleProductGrid from '@/components/Products/SimpleProductGrid';
import LiveChatWidget from '@/components/LiveChat/LiveChatWidget';
import { CategoryPageSEO } from '@/components/SEO/CategoryPageSEO';

const TVPage = () => {
  const tvBrands = ['VITRON', 'Hisense', 'GLD', 'Samsung', 'LG', 'Sony', 'TCL'];
  
  return (
    <div className="min-h-screen bg-background">
      <CategoryPageSEO 
        categoryName="Smart TV & Television"
        description="Shop premium Smart TVs in Kenya. VITRON TV, Hisense Smart TV, GLD TV at best prices."
        brands={tvBrands}
      />
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">
            Smart TV & Television Kenya - VITRON, Hisense, GLD TV
          </h1>
          <p className="text-lg text-muted-foreground">
            Shop premium Smart TVs from top brands. Best deals on VITRON TV, Hisense Smart TV, 
            GLD TV, Samsung TV and more. Genuine products with fast delivery across Kenya.
          </p>
        </div>
        
        <SimpleProductGrid />
      </main>
      
      <Footer />
      <LiveChatWidget />
    </div>
  );
};

export default TVPage;