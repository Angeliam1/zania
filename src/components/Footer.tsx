import React from 'react';
import { Phone, MapPin, Mail, Facebook, Instagram, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white mt-8">
      <div className="container mx-auto px-4">
        {/* Main footer content */}
        <div className="py-8 md:py-12 grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          {/* Company info */}
          <div className="space-y-4 col-span-2 md:col-span-1">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-r from-primary to-primary/80 rounded-lg flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-xl">DD</span>
              </div>
              <div>
                <h3 className="text-xl font-bold text-primary">Digital Den</h3>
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
            <h4 className="font-semibold text-sm md:text-base mb-3 md:mb-4 text-white">Quick Links</h4>
            <ul className="space-y-2">
              <li><Link to="/products?category=Electronics" className="text-xs md:text-sm text-gray-400 hover:text-primary transition-colors">Electronics</Link></li>
              <li><Link to="/products?category=Appliances" className="text-xs md:text-sm text-gray-400 hover:text-primary transition-colors">Appliances</Link></li>
              <li><Link to="/products?category=Beddings" className="text-xs md:text-sm text-gray-400 hover:text-primary transition-colors">Beddings</Link></li>
              <li><Link to="/deals" className="text-xs md:text-sm text-gray-400 hover:text-primary transition-colors">Deals & Offers</Link></li>
              <li><Link to="/track-order" className="text-xs md:text-sm text-gray-400 hover:text-primary transition-colors">Track Order</Link></li>
            </ul>
          </div>

          {/* Customer service */}
          <div>
            <h4 className="font-semibold text-sm md:text-base mb-3 md:mb-4 text-white">Customer Service</h4>
            <ul className="space-y-2">
              <li><Link to="/contact" className="text-xs md:text-sm text-gray-400 hover:text-primary transition-colors">Contact Us</Link></li>
              <li><Link to="/shipping" className="text-xs md:text-sm text-gray-400 hover:text-primary transition-colors">Shipping Info</Link></li>
              <li><Link to="/returns" className="text-xs md:text-sm text-gray-400 hover:text-primary transition-colors">Returns & Refunds</Link></li>
              <li><Link to="/warranty" className="text-xs md:text-sm text-gray-400 hover:text-primary transition-colors">Warranty</Link></li>
              <li><Link to="/faq" className="text-xs md:text-sm text-gray-400 hover:text-primary transition-colors">FAQs</Link></li>
            </ul>
          </div>

          {/* Contact info */}
          <div>
            <h4 className="font-semibold text-sm md:text-base mb-3 md:mb-4 text-white">Get in Touch</h4>
            <div className="space-y-3">
              <a href="tel:+254725333337" className="flex items-center space-x-2 hover:text-primary transition-colors">
                <Phone className="w-4 h-4 text-primary flex-shrink-0" />
                <span className="text-xs md:text-sm text-gray-400">+254 725 333 337</span>
              </a>
              <div className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <span className="text-xs md:text-sm text-gray-400">Githunguri town, Kiambu County</span>
              </div>
              <a href="mailto:info@digitalden.co.ke" className="flex items-center space-x-2 hover:text-primary transition-colors">
                <Mail className="w-4 h-4 text-primary flex-shrink-0" />
                <span className="text-xs md:text-sm text-gray-400 break-all">info@digitalden.co.ke</span>
              </a>
              
              {/* Social links */}
              <div className="pt-2">
                <p className="text-xs text-gray-500 mb-2">Follow us:</p>
                <div className="flex space-x-2">
                  <a 
                    href="https://www.facebook.com/profile.php?id=61583601309109" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-8 h-8 bg-gray-800 hover:bg-primary rounded-lg flex items-center justify-center transition-colors"
                  >
                    <Facebook className="w-4 h-4" />
                  </a>
                  <a 
                    href="https://wa.me/254725333337" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-8 h-8 bg-gray-800 hover:bg-green-600 rounded-lg flex items-center justify-center transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="py-4 md:py-6 border-t border-gray-800">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
            <div className="flex items-center gap-3 flex-wrap justify-center">
              <span className="text-xs text-gray-500">We accept:</span>
              <div className="flex items-center gap-2">
                {/* M-PESA */}
                <div className="bg-green-600 px-2 py-1 rounded">
                  <span className="text-white text-[10px] md:text-xs font-bold">M-PESA</span>
                </div>
                {/* Visa */}
                <div className="bg-blue-700 px-2 py-1 rounded">
                  <span className="text-white text-[10px] md:text-xs font-bold">VISA</span>
                </div>
                {/* Mastercard */}
                <div className="bg-gradient-to-r from-red-600 to-yellow-500 px-2 py-1 rounded">
                  <span className="text-white text-[10px] md:text-xs font-bold">Mastercard</span>
                </div>
              </div>
            </div>
            
            <p className="text-gray-500 text-xs text-center sm:text-right">
              © {new Date().getFullYear()} Digital Den. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
