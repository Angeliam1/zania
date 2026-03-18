import React from 'react';
import { Truck, Shield, RotateCcw, Headphones } from 'lucide-react';

const features = [
  { icon: Truck, title: 'Fast Delivery', desc: 'Across Kenya' },
  { icon: Shield, title: 'Secure Payments', desc: 'M-Pesa & Card' },
  { icon: RotateCcw, title: 'Easy Returns', desc: '& Refunds' },
  { icon: Headphones, title: 'Trusted Sellers', desc: 'Genuine Products' },
];

const TrustBanner = () => {
  return (
    <section className="px-3 md:px-4 lg:px-6 py-3">
      <div className="bg-card rounded-xl border border-border/30 shadow-sm">
        <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-border/20">
          {features.map((feature) => (
            <div key={feature.title} className="flex items-center gap-2.5 p-3 md:p-4">
              <div className="w-9 h-9 bg-accent/10 rounded-lg flex items-center justify-center shrink-0">
                <feature.icon className="w-4.5 h-4.5 text-accent" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] md:text-xs font-bold text-foreground truncate">{feature.title}</p>
                <p className="text-[10px] text-muted-foreground truncate">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustBanner;
