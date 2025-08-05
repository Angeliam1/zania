
import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowRight, Zap, Shield, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';

const Hero = () => {
  return (
    <section className="gradient-bg text-white py-20">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="animate-fade-in-up">
            <h1 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
              Your Digital
              <span className="text-yellow-300"> Lifestyle</span>
              <br />
              Starts Here
            </h1>
            <p className="text-xl mb-8 text-blue-100">
              Discover the latest electronics, premium appliances, and comfortable beddings. 
              Quality products delivered right to your doorstep in Kenya.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 mb-12">
              <Link to="/products?category=Electronics">
                <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100">
                  Shop Electronics <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link to="/products">
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-blue-600 bg-transparent">
                  View All Categories
                </Button>
              </Link>
            </div>
            
            {/* Features */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="flex items-center space-x-3">
                <Zap className="w-6 h-6 text-yellow-300" />
                <span className="text-sm">Latest Technology</span>
              </div>
              <div className="flex items-center space-x-3">
                <Shield className="w-6 h-6 text-yellow-300" />
                <span className="text-sm">Quality Guaranteed</span>
              </div>
              <div className="flex items-center space-x-3">
                <Truck className="w-6 h-6 text-yellow-300" />
                <span className="text-sm">Fast Delivery</span>
              </div>
            </div>
          </div>
          
          <div className="relative">
            <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 border border-white/20">
              <div className="grid grid-cols-2 gap-4">
                <Link to="/products?category=Electronics&subcategory=Smartphones" className="bg-white/20 rounded-2xl p-6 text-center hover:scale-105 transition-transform cursor-pointer block">
                  <div className="text-3xl mb-2">📱</div>
                  <h3 className="font-semibold mb-1">Smartphones</h3>
                  <p className="text-sm text-blue-100">Latest models</p>
                </Link>
                <Link to="/products?category=Electronics&subcategory=Laptops" className="bg-white/20 rounded-2xl p-6 text-center hover:scale-105 transition-transform cursor-pointer block">
                  <div className="text-3xl mb-2">💻</div>
                  <h3 className="font-semibold mb-1">Laptops</h3>
                  <p className="text-sm text-blue-100">Work & Gaming</p>
                </Link>
                <Link to="/products?category=Appliances" className="bg-white/20 rounded-2xl p-6 text-center hover:scale-105 transition-transform cursor-pointer block">
                  <div className="text-3xl mb-2">🏠</div>
                  <h3 className="font-semibold mb-1">Appliances</h3>
                  <p className="text-sm text-blue-100">For your home</p>
                </Link>
                <Link to="/products?category=Beddings" className="bg-white/20 rounded-2xl p-6 text-center hover:scale-105 transition-transform cursor-pointer block">
                  <div className="text-3xl mb-2">🛏️</div>
                  <h3 className="font-semibold mb-1">Beddings</h3>
                  <p className="text-sm text-blue-100">Comfort & style</p>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
