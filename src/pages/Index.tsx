import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductsShowcase from '@/components/Products/ProductsShowcase';
import ProductRecommendations from '@/components/ProductRecommendations';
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
      
      {/* Hero Section */}
      <section className="section-padding bg-gradient-to-br from-background via-muted/20 to-background">
        <div className="container">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <Badge className="bg-primary/10 text-primary border-primary/20 text-sm px-4 py-2">
              Digital Den - Your Tech Partner
            </Badge>
            
            <h1 className="text-4xl md:text-6xl font-bold text-balance">
              Premium Electronics & 
              <span className="text-primary"> Technology Solutions</span>
            </h1>
            
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
              Discover cutting-edge technology, authentic products, and exceptional service. 
              From smartphones to smart homes, we've got you covered.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/products">
                <Button size="lg" className="btn-primary">
                  Shop Now
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Button variant="outline" size="lg" className="focus-ring">
                View Categories
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Indicators */}
      <section className="section-padding-sm bg-muted/30">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { icon: Shield, title: "Authentic Products", desc: "100% genuine electronics" },
              { icon: Truck, title: "Fast Delivery", desc: "Same-day delivery in Nairobi" },
              { icon: Star, title: "Top Rated", desc: "4.8/5 customer satisfaction" },
              { icon: Headphones, title: "24/7 Support", desc: "Always here to help" }
            ].map((feature, index) => (
              <Card key={index} className="card-clean text-center">
                <CardContent className="p-6">
                  <feature.icon className="w-8 h-8 text-primary mx-auto mb-3" />
                  <h3 className="font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="section-padding">
        <div className="container">
          <ProductsShowcase
            title="Featured Products"
            subtitle="Hand-picked products just for you"
            featuredOnly={true}
            maxItems={8}
            showFilters={false}
          />
        </div>
      </section>

      {/* AI Recommendations */}
      <section className="section-padding bg-muted/20">
        <div className="container">
          <ProductRecommendations title="Recommended for You" showTitle={true} />
        </div>
      </section>

      {/* All Products Preview */}
      <section className="section-padding">
        <div className="container">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-3xl font-bold">Explore All Products</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Browse our complete collection of premium electronics and tech accessories
            </p>
          </div>
          
          <ProductsShowcase
            title=""
            subtitle=""
            maxItems={12}
            showSearch={true}
            showFilters={true}
          />
          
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