import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, MessageCircle, Instagram, Youtube } from 'lucide-react';
import zaniaLogo from '@/assets/zania-logo-new.png';

const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground mt-6">
      {/* Links row */}
      <div className="border-b border-primary-foreground/10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-primary-foreground/60">
            <Link to="/about" className="hover:text-accent transition-colors">About Us</Link>
            <Link to="/contact" className="hover:text-accent transition-colors">Help Center</Link>
            <Link to="/shipping" className="hover:text-accent transition-colors">Shipping & Returns</Link>
            <Link to="/faq" className="hover:text-accent transition-colors">Privacy Policy</Link>
            <span className="text-primary-foreground/40">Follow Us</span>
            <div className="flex items-center gap-2">
              <a href="https://www.facebook.com/profile.php?id=61583601309109" target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="#" className="hover:text-accent transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="hover:text-accent transition-colors">
                <Youtube className="w-4 h-4" />
              </a>
            </div>
            {/* Payment icons */}
            <div className="flex items-center gap-1.5 ml-2">
              <div className="bg-primary-foreground/20 px-2 py-0.5 rounded text-[9px] font-bold text-primary-foreground">VISA</div>
              <div className="bg-primary-foreground/20 px-2 py-0.5 rounded text-[9px] font-bold text-primary-foreground">MC</div>
              <div className="bg-accent px-2 py-0.5 rounded text-[9px] font-bold text-accent-foreground">M-PESA</div>
              <div className="bg-primary-foreground/20 px-2 py-0.5 rounded text-[9px] font-bold text-primary-foreground">Paypal</div>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="container mx-auto px-4 py-3">
        <p className="text-center text-primary-foreground/40 text-[11px]">
          © {new Date().getFullYear()} <span className="font-bold">ZANIA</span>. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
