import React from 'react';
import { Phone, MapPin, Mail, Facebook, MessageCircle, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-foreground text-background mt-8">
      <div className="container mx-auto px-4">
        {/* Main footer */}
        <div className="py-10 md:py-14 grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-10">
          {/* Brand */}
          <div className="space-y-4 col-span-2 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                <span className="text-primary-foreground font-black text-base">DD</span>
              </div>
              <div>
                <h3 className="text-lg font-black tracking-tight">Digital Den</h3>
                <p className="text-[10px] text-background/40 font-medium tracking-widest uppercase">Your Tech Sanctuary</p>
              </div>
            </div>
            <p className="text-sm text-background/50 leading-relaxed">
              Kenya's trusted destination for quality electronics, appliances, and beddings. 
              Authentic products, fast delivery nationwide.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-bold text-sm mb-4 text-background/90">Shop</h4>
            <ul className="space-y-2.5">
              {[
                { to: '/products?category=Electronics', label: 'Electronics' },
                { to: '/products?category=Appliances', label: 'Appliances' },
                { to: '/products?category=Beddings', label: 'Beddings' },
                { to: '/deals', label: 'Deals & Offers' },
                { to: '/sell', label: 'Sell on Digital Den' },
                { to: '/track-order', label: 'Track Order' },
              ].map(link => (
                <li key={link.to}>
                  <Link to={link.to} className="text-xs text-background/40 hover:text-primary transition-colors flex items-center gap-1 group">
                    {link.label}
                    <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-bold text-sm mb-4 text-background/90">Support</h4>
            <ul className="space-y-2.5">
              {[
                { to: '/contact', label: 'Contact Us' },
                { to: '/shipping', label: 'Shipping Info' },
                { to: '/returns', label: 'Returns & Refunds' },
                { to: '/warranty', label: 'Warranty' },
                { to: '/faq', label: 'FAQs' },
              ].map(link => (
                <li key={link.to}>
                  <Link to={link.to} className="text-xs text-background/40 hover:text-primary transition-colors flex items-center gap-1 group">
                    {link.label}
                    <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-bold text-sm mb-4 text-background/90">Contact</h4>
            <div className="space-y-3">
              <a href="tel:+254725333337" className="flex items-center gap-2.5 hover:text-primary transition-colors group">
                <div className="w-8 h-8 bg-background/5 rounded-lg flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <Phone className="w-3.5 h-3.5 text-primary" />
                </div>
                <span className="text-xs text-background/50">+254 725 333 337</span>
              </a>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-background/5 rounded-lg flex items-center justify-center">
                  <MapPin className="w-3.5 h-3.5 text-primary" />
                </div>
                <span className="text-xs text-background/50">Githunguri, Kiambu County</span>
              </div>
              <a href="mailto:info@digitalden.co.ke" className="flex items-center gap-2.5 hover:text-primary transition-colors group">
                <div className="w-8 h-8 bg-background/5 rounded-lg flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <Mail className="w-3.5 h-3.5 text-primary" />
                </div>
                <span className="text-xs text-background/50 break-all">info@digitalden.co.ke</span>
              </a>
              
              {/* Social */}
              <div className="flex gap-2 pt-2">
                <a 
                  href="https://www.facebook.com/profile.php?id=61583601309109" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-9 h-9 bg-background/5 hover:bg-primary/20 rounded-xl flex items-center justify-center transition-all hover:scale-110"
                >
                  <Facebook className="w-4 h-4 text-background/60" />
                </a>
                <a 
                  href="https://wa.me/254725333337" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-9 h-9 bg-background/5 hover:bg-green-500/20 rounded-xl flex items-center justify-center transition-all hover:scale-110"
                >
                  <MessageCircle className="w-4 h-4 text-background/60" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="py-5 border-t border-background/10">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
            <div className="flex items-center gap-3 flex-wrap justify-center">
              <span className="text-[10px] text-background/30 uppercase tracking-wider font-medium">We accept</span>
              <div className="flex items-center gap-1.5">
                <div className="bg-green-600 px-2.5 py-1 rounded-md">
                  <span className="text-white text-[10px] font-black">M-PESA</span>
                </div>
                <div className="bg-blue-700 px-2.5 py-1 rounded-md">
                  <span className="text-white text-[10px] font-black">VISA</span>
                </div>
                <div className="bg-gradient-to-r from-red-600 to-yellow-500 px-2.5 py-1 rounded-md">
                  <span className="text-white text-[10px] font-black">MC</span>
                </div>
              </div>
            </div>
            
            <p className="text-background/30 text-[10px] tracking-wider">
              © {new Date().getFullYear()} Digital Den. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
