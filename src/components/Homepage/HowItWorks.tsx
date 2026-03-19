import React from 'react';
import { Search, ShoppingCart, Truck, ThumbsUp } from 'lucide-react';

const steps = [
  { icon: Search, title: 'Browse & Search', desc: 'Find products from trusted Kenyan vendors', step: '01', color: 'bg-primary/10 text-primary' },
  { icon: ShoppingCart, title: 'Add to Cart', desc: 'Select variants, compare prices & add to cart', step: '02', color: 'bg-accent/10 text-accent' },
  { icon: Truck, title: 'Fast Delivery', desc: 'Pay via M-Pesa & get 1-3 day delivery across Kenya', step: '03', color: 'bg-emerald-500/10 text-emerald-600' },
  { icon: ThumbsUp, title: 'Rate & Review', desc: 'Share your experience to help other shoppers', step: '04', color: 'bg-amber-500/10 text-amber-600' },
];

const HowItWorks = () => (
  <div className="mt-4 bg-card border border-border/40 rounded-xl overflow-hidden">
    <div className="px-4 py-3 border-b border-border/30 bg-muted/20">
      <h2 className="text-sm font-black text-foreground">How ZANIA Works</h2>
      <p className="text-[10px] text-muted-foreground">Shop with confidence in 4 simple steps</p>
    </div>
    <div className="p-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {steps.map((step) => (
          <div key={step.title} className="text-center group">
            <div className="relative mb-3">
              <div className={`w-12 h-12 rounded-2xl ${step.color} flex items-center justify-center mx-auto shadow-sm group-hover:scale-110 transition-transform`}>
                <step.icon className="w-5 h-5" />
              </div>
              <span className="absolute -top-1 -right-1 bg-accent text-accent-foreground text-[8px] font-black w-5 h-5 rounded-full flex items-center justify-center shadow-sm">
                {step.step}
              </span>
            </div>
            <p className="text-xs font-bold text-foreground">{step.title}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">{step.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default HowItWorks;
