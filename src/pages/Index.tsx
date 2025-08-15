import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SimpleProductGrid from '@/components/Products/SimpleProductGrid';
import LiveChatWidget from '@/components/LiveChat/LiveChatWidget';
import { Button } from '@/components/ui/button';
import { ArrowRight, Shield, Truck, Star } from 'lucide-react';
import { Link } from 'react-router-dom';

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Clean Hero Section */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center space-y-6">
            <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold tracking-tight">
              Premium Electronics at 
              <span className="text-primary"> Best Prices</span>
            </h1>
            
            <p className="text-base md:text-lg text-muted-foreground">
              Authentic products with fast delivery across Kenya
            </p>
            
            <Link to="/products">
              <Button size="lg" className="h-12 px-8 text-base">
                Shop Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Trust Badges - Mobile Optimized */}
      <section className="py-6 border-y bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-3 gap-4 md:flex md:justify-center md:gap-12">
            {[
              { icon: Shield, text: "100% Authentic" },
              { icon: Truck, text: "Fast Delivery" },
              { icon: Star, text: "Top Rated" }
            ].map((item, index) => (
              <div key={index} className="flex flex-col md:flex-row items-center gap-2 text-center md:text-left">
                <item.icon className="w-5 h-5 text-primary flex-shrink-0" />
                <span className="text-xs md:text-sm font-medium text-foreground">{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h2 className="text-xl md:text-2xl lg:text-3xl font-bold mb-3">Featured Products</h2>
            <p className="text-sm md:text-base text-muted-foreground">
              Discover our best sellers and latest arrivals
            </p>
          </div>
          
          <SimpleProductGrid />
          
          <div className="text-center mt-10">
            <Link to="/products">
              <Button variant="outline" size="lg" className="h-12 px-8">
                View All Products
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
      <LiveChatWidget />
    </div>
  );
};

export default Index;