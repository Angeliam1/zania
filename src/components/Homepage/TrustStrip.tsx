import React from 'react';
import { Truck, Shield, RotateCcw, CreditCard } from 'lucide-react';

const items = [
  { icon: Truck, label: 'Free Delivery', sub: '1–3 days across Kenya' },
  { icon: Shield, label: '100% Genuine', sub: 'Verified sellers only' },
  { icon: RotateCcw, label: '30-Day Returns', sub: 'Easy refund process' },
  { icon: CreditCard, label: 'M-Pesa & Card', sub: 'Secure payments' },
];

const TrustStrip = () => (
  <div className="bg-card border-b border-border/30">
    <div className="max-w-[1280px] mx-auto px-3 md:px-4">
      <div className="flex items-center justify-between md:justify-center md:gap-8 overflow-x-auto scrollbar-hide">
        {items.map(({ icon: Icon, label, sub }) => (
          <div key={label} className="flex items-center gap-2 py-2.5 px-3 shrink-0">
            <div className="w-7 h-7 bg-accent/10 rounded-lg flex items-center justify-center">
              <Icon className="w-3.5 h-3.5 text-accent" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold text-foreground">{label}</p>
              <p className="text-[9px] text-muted-foreground hidden sm:block">{sub}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default TrustStrip;
