import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Eye, Package, Download, MessageCircle, Receipt } from 'lucide-react';
import { format } from 'date-fns';
import OrderStatusBadge from './OrderStatusBadge';
import ReceiptModal from '@/components/Receipt/ReceiptModal';

interface OrderSummaryCardProps {
  order: any;
  onViewDetails: (order: any) => void;
  onTrackOrder?: (order: any) => void;
  onContactSupport?: () => void;
}

const OrderSummaryCard: React.FC<OrderSummaryCardProps> = ({
  order,
  onViewDetails,
  onTrackOrder,
  onContactSupport
}) => {
  const getOrderTotal = () => {
    if (order.total_amount) return order.total_amount;
    if (order.subtotal && order.delivery_fee) {
      return order.subtotal + order.delivery_fee;
    }
    return 0;
  };

  const getItemCount = () => {
    if (Array.isArray(order.items)) {
      return order.items.reduce((total: number, item: any) => total + (item.quantity || 0), 0);
    }
    return 0;
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <Package className="h-5 w-5" />
              Order #{order.order_number || order.id}
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Placed on {format(new Date(order.created_at), 'MMM dd, yyyy')}
            </p>
          </div>
          <OrderStatusBadge status={order.status} showIcon />
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Order Summary */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Total Amount</p>
            <p className="font-semibold text-lg">KSh {getOrderTotal().toLocaleString()}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Items</p>
            <p className="font-medium">{getItemCount()} items</p>
          </div>
        </div>

        {/* Payment Method */}
        <div>
          <p className="text-sm text-muted-foreground">Payment Method</p>
          <p className="font-medium capitalize">{order.payment_method}</p>
        </div>

        {/* Shipping Info */}
        {order.shipping_info && (
          <div>
            <p className="text-sm text-muted-foreground">Delivery Address</p>
            <p className="text-sm">
              {order.shipping_info.address}, {order.shipping_info.city}, {order.shipping_info.county}
            </p>
          </div>
        )}

        <Separator />

        {/* Action Buttons */}
        <div className="flex gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onViewDetails(order)}
            className="flex items-center gap-2 flex-1"
          >
            <Eye className="h-4 w-4" />
            View Details
          </Button>

          <ReceiptModal
            order={order}
            trigger={
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <Receipt className="h-4 w-4" />
                Receipt
              </Button>
            }
          />
          
          {onTrackOrder && order.status !== 'delivered' && order.status !== 'cancelled' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onTrackOrder(order)}
              className="flex items-center gap-2"
            >
              <Package className="h-4 w-4" />
              Track
            </Button>
          )}
          
          {onContactSupport && (
            <Button
              variant="outline"
              size="sm"
              onClick={onContactSupport}
              className="flex items-center gap-2"
            >
              <MessageCircle className="h-4 w-4" />
              Support
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default OrderSummaryCard;