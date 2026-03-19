import React from 'react';
import { Search, ShoppingCart, Truck, ThumbsUp } from 'lucide-react';

const steps = [
  { icon: Search, title: 'Browse & Search', desc: 'Find products from trusted Kenyan vendors', color: 'bg-primary/10 text-primary' },
  { icon: ShoppingCart, title: 'Add to Cart', desc: 'Select variants, compare prices & add to cart', color: 'bg-accent/10 text-accent' },
  { icon: Truck, title: 'Fast Delivery', desc: 'Pay via M-Pesa & get 1-3 day delivery across Kenya', color: 'bg-emerald-500/10 text-emerald-600' },
  { icon: ThumbsUp, title: 'Rate & Review', desc: 'Share your experience to help other shoppers', color: 'bg-amber-500/10 text-amber-600' },
];

const HowItWorks = () => (
  <div className="mt-4 bg-card border border-border/40 rounded-sm overflow-hidden">
    <div className="px-3 py-2 border-b border-border/30">
      <h2 className="text-sm font-bold text-foreground">How ZANIA Works</h2>
    </div>
    <div className="p-3">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {steps.map((step, i) => (
          <div key={step.title} className="text-center">
            <div className={`w-10 h-10 rounded-xl ${step.color} flex items-center justify-center mx-auto mb-2`}>
              <step.icon className="w-5 h-5" />
            </div>
            <div className="text-[10px] font-bold text-accent mb-0.5">Step {i + 1}</div>
            <p className="text-xs font-bold text-foreground">{step.title}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">{step.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default HowItWorks;
