import React from 'react';
import { Phone, MapPin, Mail, Facebook, Instagram, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="container mx-auto px-4">
        {/* Main footer content */}
        <div className="py-12 grid md:grid-cols-4 gap-8">
          {/* Company info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">DD</span>
              </div>
              <div>
                <h3 className="text-xl font-bold text-blue-400">Digital Den</h3>
                <p className="text-xs text-gray-400">Your Tech Sanctuary</p>
              </div>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">
              Kenya's trusted destination for quality electronics, appliances, and beddings. 
              Serving customers nationwide with authentic products.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-semibold text-base mb-4 text-white">Quick Links</h4>
            <ul className="space-y-2">
              <li><Link to="/products?category=Electronics" className="text-sm text-gray-400 hover:text-blue-400 transition-colors">Electronics</Link></li>
              <li><Link to="/products?category=Appliances" className="text-sm text-gray-400 hover:text-blue-400 transition-colors">Appliances</Link></li>
              <li><Link to="/products?category=Beddings" className="text-sm text-gray-400 hover:text-blue-400 transition-colors">Beddings</Link></li>
              <li><Link to="/deals" className="text-sm text-gray-400 hover:text-blue-400 transition-colors">Deals & Offers</Link></li>
              <li><Link to="/orders" className="text-sm text-gray-400 hover:text-blue-400 transition-colors">Track Order</Link></li>
            </ul>
          </div>

          {/* Customer service */}
          <div>
            <h4 className="font-semibold text-base mb-4 text-white">Customer Service</h4>
            <ul className="space-y-2">
              <li><Link to="/contact" className="text-sm text-gray-400 hover:text-blue-400 transition-colors">Contact Us</Link></li>
              <li><Link to="/shipping" className="text-sm text-gray-400 hover:text-blue-400 transition-colors">Shipping Info</Link></li>
              <li><Link to="/returns" className="text-sm text-gray-400 hover:text-blue-400 transition-colors">Returns & Refunds</Link></li>
              <li><Link to="/warranty" className="text-sm text-gray-400 hover:text-blue-400 transition-colors">Warranty</Link></li>
              <li><Link to="/faq" className="text-sm text-gray-400 hover:text-blue-400 transition-colors">FAQs</Link></li>
            </ul>
          </div>

          {/* Contact info */}
          <div>
            <h4 className="font-semibold text-base mb-4 text-white">Get in Touch</h4>
            <div className="space-y-3">
              <a href="tel:+254725333337" className="flex items-center space-x-3 hover:text-blue-400 transition-colors">
                <Phone className="w-4 h-4 text-blue-400" />
                <span className="text-sm text-gray-400">+254 725 333 337</span>
              </a>
              <div className="flex items-start space-x-3">
                <MapPin className="w-4 h-4 text-blue-400 mt-0.5" />
                <span className="text-sm text-gray-400">Githunguri town, Kiambu County</span>
              </div>
              <a href="mailto:info@digitalden.co.ke" className="flex items-center space-x-3 hover:text-blue-400 transition-colors">
                <Mail className="w-4 h-4 text-blue-400" />
                <span className="text-sm text-gray-400">info@digitalden.co.ke</span>
              </a>
              
              {/* Social links */}
              <div className="pt-3">
                <p className="text-xs text-gray-500 mb-2">Follow us:</p>
                <div className="flex space-x-2">
                  <a 
                    href="https://www.facebook.com/profile.php?id=61583601309109" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-9 h-9 bg-gray-800 hover:bg-blue-600 rounded-lg flex items-center justify-center transition-colors"
                  >
                    <Facebook className="w-4 h-4" />
                  </a>
                  <a 
                    href="https://wa.me/254725333337" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-9 h-9 bg-gray-800 hover:bg-green-600 rounded-lg flex items-center justify-center transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="py-6 border-t border-gray-800">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4">
              <span className="text-xs text-gray-500">We accept:</span>
              <div className="flex items-center gap-3">
                {/* M-PESA */}
                <div className="bg-green-600 px-3 py-1.5 rounded">
                  <span className="text-white text-xs font-bold">M-PESA</span>
                </div>
                {/* Visa */}
                <div className="bg-blue-700 px-3 py-1.5 rounded">
                  <span className="text-white text-xs font-bold">VISA</span>
                </div>
                {/* Mastercard */}
                <div className="bg-gradient-to-r from-red-600 to-yellow-500 px-3 py-1.5 rounded">
                  <span className="text-white text-xs font-bold">Mastercard</span>
                </div>
              </div>
            </div>
            
            <p className="text-gray-500 text-xs text-center md:text-right">
              © 2024 Digital Den. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
