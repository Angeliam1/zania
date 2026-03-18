import React from 'react';
import { ShieldCheck, Truck, RotateCcw, CreditCard, BadgeCheck, Clock } from 'lucide-react';

interface Props {
  brand?: string;
  warranty?: string;
  isInStock: boolean;
}

const ProductTrustBar: React.FC<Props> = ({ brand, warranty, isInStock }) => {
  const deliveryDays = isInStock ? '1–3 days' : 'Unavailable';

  const items = [
    { icon: BadgeCheck, label: 'Verified Product', sublabel: brand || 'Authentic', color: 'text-emerald-600' },
    { icon: Truck, label: 'Fast Delivery', sublabel: deliveryDays, color: 'text-blue-600' },
    { icon: Clock, label: 'Delivery Estimate', sublabel: 'Nairobi: 1 day', color: 'text-amber-600' },
    { icon: ShieldCheck, label: 'Warranty', sublabel: warranty || '1 Year', color: 'text-purple-600' },
    { icon: RotateCcw, label: 'Easy Returns', sublabel: '30 Day Policy', color: 'text-rose-600' },
    { icon: CreditCard, label: 'Payment', sublabel: 'M-Pesa · Card', color: 'text-teal-600' },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
      {items.map(({ icon: Icon, label, sublabel, color }) => (
        <div
          key={label}
          className="flex items-center gap-2.5 p-2.5 bg-muted/30 rounded-lg border border-border/20"
        >
          <Icon className={`w-4 h-4 ${color} flex-shrink-0`} />
          <div className="min-w-0">
            <p className="text-[10px] text-muted-foreground font-medium leading-none">{label}</p>
            <p className="text-xs font-bold text-foreground truncate">{sublabel}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProductTrustBar;
