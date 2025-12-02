import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SimpleProductGrid from '@/components/Products/SimpleProductGrid';
import WhatsAppButton from '@/components/LiveChat/WhatsAppButton';
import SEOHead from '@/components/SEO/SEOHead';

import FeaturedCategories from '@/components/FeaturedCategories';
import TrustBadges from '@/components/TrustBadges';
import Testimonials from '@/components/Testimonials';
import NewsletterSignup from '@/components/NewsletterSignup';
import { Button } from '@/components/ui/button';
import { ArrowRight, Shield, Truck, Star, Award, RefreshCw, HeadphonesIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <SEOHead 
        title="Digital Den - The Home of Electronics in Kenya"
        description="Shop authentic electronics, home appliances, and bedding at Digital Den. Fast delivery across Kenya with 100% genuine products and competitive prices."
        keywords="electronics store Kenya, smartphones, laptops, home appliances, bedding, authentic products, free delivery Kenya"
        url="https://digitalden.co.ke"
      />
      <Header />
      
      {/* Enhanced Hero Section */}
      <section className="py-16 md:py-20 bg-gradient-to-br from-background via-background to-primary/5">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <div className="space-y-4">
              <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold tracking-tight">
                The Home of Electronics at 
                <span className="text-primary block md:inline"> Best Prices</span>
              </h1>
              
              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
                Kenya's most trusted destination for authentic electronics, home appliances, and bedding. 
                Fast delivery nationwide with 100% genuine products.
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/products">
                <Button size="lg" className="h-14 px-8 text-lg font-semibold">
                  Shop Now
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/deals">
                <Button variant="outline" size="lg" className="h-14 px-8 text-lg">
                  View Deals
                </Button>
              </Link>
            </div>

            {/* Hero Stats */}
            <div className="grid grid-cols-3 gap-4 md:gap-8 pt-8">
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-primary">5K+</div>
                <div className="text-sm text-muted-foreground">Happy Customers</div>
              </div>
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-primary">24/7</div>
                <div className="text-sm text-muted-foreground">Support</div>
              </div>
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-primary">4.8★</div>
                <div className="text-sm text-muted-foreground">Rating</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <TrustBadges variant="horizontal" />

      {/* Featured Categories */}
      <FeaturedCategories />

      {/* Featured Products */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">Featured Products</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Discover our best sellers and latest arrivals, carefully selected for quality and value.
            </p>
          </div>
          
          <SimpleProductGrid />
          
          <div className="text-center mt-12">
            <Link to="/products">
              <Button variant="outline" size="lg" className="h-12 px-8">
                View All Products
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Customer Testimonials */}
      <Testimonials />

      {/* Newsletter Signup */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <NewsletterSignup variant="card" />
          </div>
        </div>
      </section>

      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default Index;