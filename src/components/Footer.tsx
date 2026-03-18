import React from 'react';
import { Phone, MapPin, Mail, Facebook, MessageCircle, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import zaniaLogo from '@/assets/zania-logo-new.png';

const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground mt-8">
      <div className="container mx-auto px-4">
        <div className="py-10 md:py-14 grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-10">
          {/* Brand */}
          <div className="space-y-4 col-span-2 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <img src={zaniaLogo} alt="ZANIA" className="h-10 w-auto object-contain brightness-0 invert" />
            </div>
            <p className="text-sm text-primary-foreground/50 leading-relaxed">
              Kenya's trusted destination for quality electronics, appliances, and beddings. 
              Authentic products, fast delivery nationwide.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-bold text-sm mb-4 text-primary-foreground/90">Shop</h4>
            <ul className="space-y-2.5">
              {[
                { to: '/products?category=Electronics', label: 'Electronics' },
                { to: '/products?category=Appliances', label: 'Appliances' },
                { to: '/products?category=Beddings', label: 'Beddings' },
                { to: '/deals', label: 'Deals & Offers' },
                { to: '/sell', label: 'Sell on ZANIA' },
                { to: '/track-order', label: 'Track Order' },
              ].map(link => (
                <li key={link.to}>
                  <Link to={link.to} className="text-xs text-primary-foreground/40 hover:text-accent transition-colors flex items-center gap-1 group">
                    {link.label}
                    <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-bold text-sm mb-4 text-primary-foreground/90">Support</h4>
            <ul className="space-y-2.5">
              {[
                { to: '/contact', label: 'Contact Us' },
                { to: '/shipping', label: 'Shipping Info' },
                { to: '/returns', label: 'Returns & Refunds' },
                { to: '/warranty', label: 'Warranty' },
                { to: '/faq', label: 'FAQs' },
              ].map(link => (
                <li key={link.to}>
                  <Link to={link.to} className="text-xs text-primary-foreground/40 hover:text-accent transition-colors flex items-center gap-1 group">
                    {link.label}
                    <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-bold text-sm mb-4 text-primary-foreground/90">Contact</h4>
            <div className="space-y-3">
              <a href="tel:+254725333337" className="flex items-center gap-2.5 hover:text-accent transition-colors group">
                <div className="w-8 h-8 bg-primary-foreground/5 rounded-lg flex items-center justify-center group-hover:bg-accent/20 transition-colors">
                  <Phone className="w-3.5 h-3.5 text-accent" />
                </div>
                <span className="text-xs text-primary-foreground/50">+254 725 333 337</span>
              </a>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-primary-foreground/5 rounded-lg flex items-center justify-center">
                  <MapPin className="w-3.5 h-3.5 text-accent" />
                </div>
                <span className="text-xs text-primary-foreground/50">Githunguri, Kiambu County</span>
              </div>
              <a href="mailto:info@zania.co.ke" className="flex items-center gap-2.5 hover:text-accent transition-colors group">
                <div className="w-8 h-8 bg-primary-foreground/5 rounded-lg flex items-center justify-center group-hover:bg-accent/20 transition-colors">
                  <Mail className="w-3.5 h-3.5 text-accent" />
                </div>
                <span className="text-xs text-primary-foreground/50 break-all">info@zania.co.ke</span>
              </a>
              
              <div className="flex gap-2 pt-2">
                <a href="https://www.facebook.com/profile.php?id=61583601309109" target="_blank" rel="noopener noreferrer" className="w-9 h-9 bg-primary-foreground/5 hover:bg-accent/20 rounded-xl flex items-center justify-center transition-all hover:scale-110">
                  <Facebook className="w-4 h-4 text-primary-foreground/60" />
                </a>
                <a href="https://wa.me/254725333337" target="_blank" rel="noopener noreferrer" className="w-9 h-9 bg-primary-foreground/5 hover:bg-accent/20 rounded-xl flex items-center justify-center transition-all hover:scale-110">
                  <MessageCircle className="w-4 h-4 text-primary-foreground/60" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="py-5 border-t border-primary-foreground/10">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
            <div className="flex items-center gap-3 flex-wrap justify-center">
              <span className="text-[10px] text-primary-foreground/30 uppercase tracking-wider font-medium">We accept</span>
              <div className="flex items-center gap-1.5">
                <div className="bg-success px-2.5 py-1 rounded-md">
                  <span className="text-success-foreground text-[10px] font-black">M-PESA</span>
                </div>
                <div className="bg-info px-2.5 py-1 rounded-md">
                  <span className="text-info-foreground text-[10px] font-black">VISA</span>
                </div>
                <div className="bg-gradient-to-r from-destructive to-accent px-2.5 py-1 rounded-md">
                  <span className="text-primary-foreground text-[10px] font-black">MC</span>
                </div>
              </div>
            </div>
            
            <p className="text-primary-foreground/30 text-[10px] tracking-wider">
              © {new Date().getFullYear()} ZANIA. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
