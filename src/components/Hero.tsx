
import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowRight, Zap, Shield, Truck, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';

const Hero = () => {
  return (
    <section className="gradient-bg text-white py-24 lg:py-32 relative overflow-hidden">
      <div className="hero-glow absolute inset-0"></div>
      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="animate-slide-in-left">
            <div className="inline-block px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full mb-6 animate-bounce-in">
              <span className="text-sm font-medium">🚀 Kenya's Premier Electronics Store</span>
            </div>
            <h1 className="text-5xl lg:text-7xl font-extrabold mb-8 leading-tight">
              Your Digital
              <span className="text-yellow-300 animate-float inline-block"> Lifestyle</span>
              <br />
              <span className="bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">Starts Here</span>
            </h1>
            <p className="text-xl lg:text-2xl mb-10 text-blue-100 leading-relaxed">
              Discover the <span className="font-semibold text-white">latest electronics</span>, premium appliances, and comfortable beddings. 
              <br />Quality products delivered right to your doorstep in Kenya.
            </p>
            <div className="flex flex-col sm:flex-row gap-6 mb-8">
              <Link to="/products?category=Electronics">
                <Button size="lg" className="bg-white text-blue-600 hover:bg-yellow-300 hover:text-blue-800 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl text-lg px-8 py-4">
                  Shop Electronics <ArrowRight className="w-6 h-6 ml-2" />
                </Button>
              </Link>
              <Link to="/products">
                <Button size="lg" variant="outline" className="border-2 border-white text-white hover:bg-white hover:text-blue-600 bg-white/10 backdrop-blur-sm transition-all duration-300 transform hover:scale-105 text-lg px-8 py-4">
                  View All Categories
                </Button>
              </Link>
            </div>
            
            {/* Admin Access Button */}
            <div className="mb-8">
              <Link to="/admin">
                <Button size="sm" className="bg-red-600 text-white hover:bg-red-700 transition-all duration-300 transform hover:scale-105 shadow-lg">
                  <Settings className="w-4 h-4 mr-2" />
                  Admin Panel Access
                </Button>
              </Link>
            </div>
            
            {/* Features */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
              <div className="flex items-center space-x-4 bg-white/10 backdrop-blur-sm rounded-xl p-4 hover:bg-white/20 transition-all duration-300">
                <div className="p-3 bg-yellow-300 rounded-full">
                  <Zap className="w-6 h-6 text-blue-600" />
                </div>
                <span className="font-medium">Latest Technology</span>
              </div>
              <div className="flex items-center space-x-4 bg-white/10 backdrop-blur-sm rounded-xl p-4 hover:bg-white/20 transition-all duration-300">
                <div className="p-3 bg-yellow-300 rounded-full">
                  <Shield className="w-6 h-6 text-blue-600" />
                </div>
                <span className="font-medium">Quality Guaranteed</span>
              </div>
              <div className="flex items-center space-x-4 bg-white/10 backdrop-blur-sm rounded-xl p-4 hover:bg-white/20 transition-all duration-300">
                <div className="p-3 bg-yellow-300 rounded-full">
                  <Truck className="w-6 h-6 text-blue-600" />
                </div>
                <span className="font-medium">Fast Delivery</span>
              </div>
            </div>
          </div>
          
          <div className="relative animate-slide-in-right">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-3xl blur-xl"></div>
            <div className="relative bg-white/15 backdrop-blur-xl rounded-3xl p-8 border border-white/30 shadow-2xl">
              <div className="grid grid-cols-2 gap-6">
                <Link to="/products?category=Electronics&subcategory=Smartphones" className="bg-gradient-to-br from-white/25 to-white/10 rounded-2xl p-6 text-center hover:scale-110 hover:from-white/35 hover:to-white/20 transition-all duration-300 cursor-pointer block group border border-white/20">
                  <div className="text-4xl mb-3 group-hover:animate-bounce">📱</div>
                  <h3 className="font-bold mb-2 text-lg">Smartphones</h3>
                  <p className="text-sm text-blue-100">Latest models</p>
                </Link>
                <Link to="/products?category=Electronics&subcategory=Laptops" className="bg-gradient-to-br from-white/25 to-white/10 rounded-2xl p-6 text-center hover:scale-110 hover:from-white/35 hover:to-white/20 transition-all duration-300 cursor-pointer block group border border-white/20">
                  <div className="text-4xl mb-3 group-hover:animate-bounce">💻</div>
                  <h3 className="font-bold mb-2 text-lg">Laptops</h3>
                  <p className="text-sm text-blue-100">Work & Gaming</p>
                </Link>
                <Link to="/products?category=Appliances" className="bg-gradient-to-br from-white/25 to-white/10 rounded-2xl p-6 text-center hover:scale-110 hover:from-white/35 hover:to-white/20 transition-all duration-300 cursor-pointer block group border border-white/20">
                  <div className="text-4xl mb-3 group-hover:animate-bounce">🏠</div>
                  <h3 className="font-bold mb-2 text-lg">Appliances</h3>
                  <p className="text-sm text-blue-100">For your home</p>
                </Link>
                <Link to="/products?category=Beddings" className="bg-gradient-to-br from-white/25 to-white/10 rounded-2xl p-6 text-center hover:scale-110 hover:from-white/35 hover:to-white/20 transition-all duration-300 cursor-pointer block group border border-white/20">
                  <div className="text-4xl mb-3 group-hover:animate-bounce">🛏️</div>
                  <h3 className="font-bold mb-2 text-lg">Beddings</h3>
                  <p className="text-sm text-blue-100">Comfort & style</p>
                </Link>
              </div>
              <div className="mt-6 text-center">
                <div className="text-sm text-blue-200 font-medium">
                  ⭐ Over 10,000+ Happy Customers ⭐
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
