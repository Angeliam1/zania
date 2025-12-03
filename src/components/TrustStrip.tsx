import React from 'react';
import { Shield, Truck, RefreshCw, Headphones } from 'lucide-react';

const TrustStrip = () => {
  const trustItems = [
    { icon: Shield, text: "100% Authentic", color: "text-green-600" },
    { icon: Truck, text: "Fast Delivery", color: "text-blue-600" },
    { icon: RefreshCw, text: "Easy Returns", color: "text-purple-600" },
    { icon: Headphones, text: "24/7 Support", color: "text-orange-600" },
  ];

  return (
    <div className="bg-muted/50 border-y border-border py-3 overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center gap-2 overflow-x-auto scrollbar-hide">
          {trustItems.map((item, index) => (
            <div 
              key={index} 
              className="flex items-center gap-1.5 min-w-fit"
            >
              <item.icon className={`w-4 h-4 ${item.color} flex-shrink-0`} />
              <span className="text-xs font-medium text-foreground whitespace-nowrap">
                {item.text}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TrustStrip;
