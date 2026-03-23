import React from 'react';
import { Truck, Shield, RotateCcw, CreditCard } from 'lucide-react';

const items = [
  { icon: Truck, label: 'Free Delivery', sub: '1–3 days across Kenya' },
  { icon: Shield, label: '100% Genuine', sub: 'Verified sellers only' },
  { icon: RotateCcw, label: '30-Day Returns', sub: 'Easy refund process' },
  { icon: CreditCard, label: 'M-Pesa & Card', sub: 'Secure payments' },
];

const TrustStrip = () => (
  <div className="bg-card border-y border-border/30">
    <div className="max-w-[1280px] mx-auto px-3 md:px-4">
      <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-border/20">
        {items.map(({ icon: Icon, label, sub }) => (
          <div key={label} className="flex items-center gap-2.5 py-3 px-2 md:px-4">
            <div className="w-8 h-8 bg-accent/10 rounded-lg flex items-center justify-center shrink-0">
              <Icon className="w-4 h-4 text-accent" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-foreground truncate">{label}</p>
              <p className="text-[9px] text-muted-foreground truncate">{sub}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default TrustStrip;
