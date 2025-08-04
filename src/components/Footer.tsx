
import React from 'react';
import { Phone, MapPin, Mail, Facebook, Instagram, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="container mx-auto px-4">
        {/* Main footer content */}
        <div className="py-16 grid md:grid-cols-4 gap-8">
          {/* Company info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">DD</span>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-blue-400">Digital Den</h3>
                <p className="text-sm text-gray-300">Your Tech & Home Store</p>
              </div>
            </div>
            <p className="text-gray-300">
              Kenya's trusted destination for quality electronics, appliances, and beddings. 
              Serving customers nationwide with authentic products and excellent service.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-semibold text-lg mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li><Link to="/products?category=Electronics" className="text-gray-300 hover:text-blue-400 transition-colors">Electronics</Link></li>
              <li><Link to="/products?category=Appliances" className="text-gray-300 hover:text-blue-400 transition-colors">Appliances</Link></li>
              <li><Link to="/products?category=Beddings" className="text-gray-300 hover:text-blue-400 transition-colors">Beddings</Link></li>
              <li><Link to="/products" className="text-gray-300 hover:text-blue-400 transition-colors">Deals & Offers</Link></li>
              <li><Link to="/orders" className="text-gray-300 hover:text-blue-400 transition-colors">Track Order</Link></li>
            </ul>
          </div>

          {/* Customer service */}
          <div>
            <h4 className="font-semibold text-lg mb-4">Customer Service</h4>
            <ul className="space-y-2">
              <li><Link to="/contact" className="text-gray-300 hover:text-blue-400 transition-colors">Contact Us</Link></li>
              <li><Link to="/shipping" className="text-gray-300 hover:text-blue-400 transition-colors">Shipping Info</Link></li>
              <li><Link to="/returns" className="text-gray-300 hover:text-blue-400 transition-colors">Returns & Refunds</Link></li>
              <li><Link to="/warranty" className="text-gray-300 hover:text-blue-400 transition-colors">Warranty</Link></li>
              <li><Link to="/faq" className="text-gray-300 hover:text-blue-400 transition-colors">FAQs</Link></li>
            </ul>
          </div>

          {/* Contact info */}
          <div>
            <h4 className="font-semibold text-lg mb-4">Get in Touch</h4>
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <Phone className="w-5 h-5 text-blue-400" />
                <span className="text-gray-300">+254725333337</span>
              </div>
              <div className="flex items-center space-x-3">
                <MapPin className="w-5 h-5 text-blue-400" />
                <span className="text-gray-300">Githunguri town, Kiambu County</span>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="w-5 h-5 text-blue-400" />
                <span className="text-gray-300">info@digitalden.co.ke</span>
              </div>
              
              {/* Social links */}
              <div className="pt-4">
                <p className="text-sm text-gray-300 mb-3">Follow us:</p>
                <div className="flex space-x-3">
                  <Button size="sm" variant="ghost" className="text-gray-300 hover:text-blue-400 p-2">
                    <Facebook className="w-5 h-5" />
                  </Button>
                  <Button size="sm" variant="ghost" className="text-gray-300 hover:text-blue-400 p-2">
                    <Instagram className="w-5 h-5" />
                  </Button>
                  <Button size="sm" variant="ghost" className="text-gray-300 hover:text-blue-400 p-2">
                    <MessageCircle className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom footer */}
        <div className="py-6 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-300 text-sm">
            © 2024 Digital Den. All rights reserved. | Privacy Policy | Terms & Conditions
          </p>
          <div className="flex items-center space-x-4 mt-4 md:mt-0">
            <span className="text-sm text-gray-300">We accept:</span>
            <div className="flex space-x-2">
              <span className="text-green-400 font-semibold">M-PESA</span>
              <span className="text-gray-300">|</span>
              <span className="text-blue-400 font-semibold">VISA</span>
              <span className="text-red-400 font-semibold">Mastercard</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
