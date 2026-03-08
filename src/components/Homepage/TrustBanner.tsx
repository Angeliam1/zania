import React from 'react';
import { Truck, Shield, RotateCcw, Headphones } from 'lucide-react';

const features = [
  { icon: Truck, title: 'Free Delivery', desc: '1-3 days nationwide' },
  { icon: Shield, title: '100% Genuine', desc: 'Authentic products' },
  { icon: RotateCcw, title: 'Easy Returns', desc: '7-day return policy' },
  { icon: Headphones, title: '24/7 Support', desc: 'Always here to help' },
];

const TrustBanner = () => {
  return (
    <section className="px-3 md:px-4 lg:px-6 py-4">
      <div className="bg-card rounded-2xl border border-border/30 shadow-sm overflow-hidden">
        <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-border/30">
          {features.map((feature) => (
            <div key={feature.title} className="flex items-center gap-3 p-4 md:p-5">
              <div className="w-10 h-10 bg-primary/8 rounded-xl flex items-center justify-center shrink-0">
                <feature.icon className="w-5 h-5 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-foreground truncate">{feature.title}</p>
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
