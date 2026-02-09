import React from 'react';
import { Truck, MapPin, Clock, Package } from 'lucide-react';
import { cn } from '@/lib/utils';

export type DeliveryMethod = 'home_delivery' | 'pickup';

interface DeliveryMethodSelectorProps {
  value: DeliveryMethod;
  onChange: (method: DeliveryMethod) => void;
  deliveryFee: number;
  isFreeDelivery: boolean;
}

export const DeliveryMethodSelector = ({
  value,
  onChange,
  deliveryFee,
  isFreeDelivery,
}: DeliveryMethodSelectorProps) => {
  return (
    <div className="space-y-3">
      <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
        How would you like to receive your order?
      </h4>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Home Delivery Option */}
        <button
          type="button"
          onClick={() => onChange('home_delivery')}
          className={cn(
            "flex flex-col items-start p-4 rounded-xl border-2 transition-all text-left",
            "hover:border-primary/50 hover:bg-primary/5",
            value === 'home_delivery' 
              ? "border-primary bg-primary/5 ring-2 ring-primary/20" 
              : "border-border"
          )}
        >
          <div className="flex items-center gap-3 w-full">
            <div className={cn(
              "p-2 rounded-lg",
              value === 'home_delivery' ? "bg-primary text-primary-foreground" : "bg-muted"
            )}>
              <Truck className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <p className="font-semibold">Home Delivery</p>
              <p className="text-sm text-muted-foreground">
                We deliver to your doorstep
              </p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 text-sm">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">Same day delivery</span>
            <span className={cn(
              "ml-auto font-medium",
              isFreeDelivery ? "text-primary" : "text-foreground"
            )}>
              {isFreeDelivery ? 'FREE' : `KSh ${deliveryFee}`}
            </span>
          </div>
        </button>

        {/* Pickup Option */}
        <button
          type="button"
          onClick={() => onChange('pickup')}
          className={cn(
            "flex flex-col items-start p-4 rounded-xl border-2 transition-all text-left",
            "hover:border-primary/50 hover:bg-primary/5",
            value === 'pickup' 
              ? "border-primary bg-primary/5 ring-2 ring-primary/20" 
              : "border-border"
          )}
        >
          <div className="flex items-center gap-3 w-full">
            <div className={cn(
              "p-2 rounded-lg",
              value === 'pickup' ? "bg-primary text-primary-foreground" : "bg-muted"
            )}>
              <MapPin className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <p className="font-semibold">Pickup Point</p>
              <p className="text-sm text-muted-foreground">
                Collect from our stores
              </p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 text-sm">
            <Package className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">Ready in 2-4 hours</span>
            <span className="ml-auto font-medium text-primary">FREE</span>
          </div>
        </button>
      </div>
    </div>
  );
};
