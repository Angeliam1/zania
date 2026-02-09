import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { MapPin, Phone, Package, Lock, Edit2, Clock, Truck } from 'lucide-react';
import { DeliveryMethod } from './DeliveryMethodSelector';
import { PickupLocation } from '@/data/pickupLocations';
import { Button } from '@/components/ui/button';

interface OrderSummaryCardProps {
  items: Array<{
    product: { name: string; price: number; image?: string };
    quantity: number;
  }>;
  subtotal: number;
  deliveryFee: number;
  isFreeDelivery: boolean;
  discountAmount: number;
  total: number;
  deliveryMethod: DeliveryMethod;
  // Home delivery info
  shippingInfo?: {
    name: string;
    phone: string;
    county: string;
    city: string;
    address: string;
    landmarks?: string;
  };
  // Pickup info
  pickupLocation?: PickupLocation | null;
  // Location locked state
  isLocationLocked?: boolean;
  onEditLocation?: () => void;
}

export const OrderSummaryCard = ({
  items,
  subtotal,
  deliveryFee,
  isFreeDelivery,
  discountAmount,
  total,
  deliveryMethod,
  shippingInfo,
  pickupLocation,
  isLocationLocked = false,
  onEditLocation,
}: OrderSummaryCardProps) => {
  return (
    <Card className="border-border/50">
      <CardContent className="p-4 space-y-4">
        {/* Items Summary */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-medium text-sm flex items-center gap-2">
              <Package className="h-4 w-4" />
              Order Items ({items.length})
            </h4>
          </div>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {items.map((item, index) => (
              <div key={index} className="flex justify-between text-sm">
                <span className="text-muted-foreground truncate flex-1 mr-2">
                  {item.quantity}x {item.product.name}
                </span>
                <span className="font-medium">
                  KSh {(item.product.price * item.quantity).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>

        <Separator />

        {/* Delivery Location */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-medium text-sm flex items-center gap-2">
              {deliveryMethod === 'home_delivery' ? (
                <Truck className="h-4 w-4" />
              ) : (
                <MapPin className="h-4 w-4" />
              )}
              {deliveryMethod === 'home_delivery' ? 'Delivery Address' : 'Pickup Location'}
            </h4>
            {!isLocationLocked && onEditLocation && (
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-7 text-xs"
                onClick={onEditLocation}
              >
                <Edit2 className="h-3 w-3 mr-1" />
                Edit
              </Button>
            )}
            {isLocationLocked && (
              <Badge variant="secondary" className="text-xs">
                <Lock className="h-3 w-3 mr-1" />
                Locked
              </Badge>
            )}
          </div>
          
          {deliveryMethod === 'home_delivery' && shippingInfo && (
            <div className="text-sm space-y-1 text-muted-foreground bg-muted/50 rounded-lg p-3">
              <p className="font-medium text-foreground">{shippingInfo.name}</p>
              <p>{shippingInfo.address}</p>
              <p>{shippingInfo.city}, {shippingInfo.county}</p>
              {shippingInfo.landmarks && (
                <p className="text-xs italic">Near: {shippingInfo.landmarks}</p>
              )}
              <p className="flex items-center gap-1 pt-1">
                <Phone className="h-3 w-3" />
                {shippingInfo.phone}
              </p>
            </div>
          )}
          
          {deliveryMethod === 'pickup' && pickupLocation && (
            <div className="text-sm space-y-1 text-muted-foreground bg-muted/50 rounded-lg p-3">
              <p className="font-medium text-foreground">{pickupLocation.name}</p>
              <p>{pickupLocation.address}</p>
              <p>{pickupLocation.city}, {pickupLocation.county}</p>
              <p className="flex items-center gap-1 pt-1">
                <Clock className="h-3 w-3" />
                {pickupLocation.operatingHours}
              </p>
            </div>
          )}
        </div>

        <Separator />

        {/* Price Breakdown */}
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span>KSh {subtotal.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">
              {deliveryMethod === 'pickup' ? 'Pickup' : 'Delivery'}
            </span>
            <span className={isFreeDelivery || deliveryMethod === 'pickup' ? 'text-primary font-medium' : ''}>
              {isFreeDelivery || deliveryMethod === 'pickup' ? 'FREE' : `KSh ${deliveryFee}`}
            </span>
          </div>
          {discountAmount > 0 && (
            <div className="flex justify-between text-primary">
              <span>Discount</span>
              <span>-KSh {discountAmount.toLocaleString()}</span>
            </div>
          )}
          <Separator />
          <div className="flex justify-between font-semibold text-base">
            <span>Total</span>
            <span>KSh {total.toLocaleString()}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
