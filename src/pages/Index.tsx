import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SimpleProductGrid from '@/components/Products/SimpleProductGrid';
import LiveChatWidget from '@/components/LiveChat/LiveChatWidget';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Star, Shield, Truck, Headphones } from 'lucide-react';
import { Link } from 'react-router-dom';

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Compact Hero Section */}
      <section className="section-padding-sm bg-gradient-to-br from-background via-muted/10 to-background">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h1 className="text-3xl md:text-5xl font-bold text-balance">
              Premium Electronics & 
              <span className="text-primary"> Technology</span>
            </h1>
            
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              Authentic products, unbeatable prices, fast delivery
            </p>
            
            <Link to="/products">
              <Button size="lg" className="btn-primary">
                Shop Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Compact Trust Indicators */}
      <section className="py-8 bg-muted/20">
        <div className="container">
          <div className="flex flex-wrap justify-center gap-8 text-center">
            {[
              { icon: Shield, title: "Authentic", desc: "100% genuine" },
              { icon: Truck, title: "Fast Delivery", desc: "Same-day in Nairobi" },
              { icon: Star, title: "Top Rated", desc: "4.8/5 satisfaction" },
              { icon: Headphones, title: "24/7 Support", desc: "Always available" }
            ].map((feature, index) => (
              <div key={index} className="flex items-center space-x-3">
                <feature.icon className="w-6 h-6 text-primary" />
                <div className="text-left">
                  <div className="font-semibold text-sm">{feature.title}</div>
                  <div className="text-xs text-muted-foreground">{feature.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Products Grid - Primary Focus */}
      <section className="section-padding">
        <div className="container">
          <div className="text-center space-y-3 mb-8">
            <h2 className="text-2xl md:text-3xl font-bold">Shop Our Products</h2>
            <p className="text-muted-foreground">
              Discover amazing deals on premium electronics
            </p>
          </div>
          <SimpleProductGrid />
          
          {/* View All Products CTA */}
          <div className="text-center mt-12">
            <Link to="/products">
              <Button size="lg" variant="outline" className="focus-ring">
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