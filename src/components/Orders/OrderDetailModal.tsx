import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Package, 
  Truck, 
  MapPin, 
  Clock, 
  Phone, 
  Mail, 
  User,
  CreditCard,
  Calendar,
  Hash,
  Receipt
} from 'lucide-react';
import { format } from 'date-fns';
import OrderStatusBadge from './OrderStatusBadge';
import { DeliveryConfirmation } from './DeliveryConfirmation';
import ReceiptModal from '@/components/Receipt/ReceiptModal';

interface OrderDetailModalProps {
  order: any;
  isOpen: boolean;
  onClose: () => void;
  onTrackOrder?: (order: any) => void;
  onContactSupport?: () => void;
}

const OrderDetailModal: React.FC<OrderDetailModalProps> = ({
  order,
  isOpen,
  onClose,
  onTrackOrder,
  onContactSupport
}) => {
  if (!order) return null;

  const getOrderTotal = () => {
    return order.total_amount || (order.subtotal || 0) + (order.delivery_fee || 0);
  };

  const getStatusSteps = (status: string) => {
    const steps = [
      { id: 'pending', label: 'Order Placed', icon: Package },
      { id: 'confirmed', label: 'Confirmed', icon: Clock },
      { id: 'processing', label: 'Processing', icon: Clock },
      { id: 'shipped', label: 'Shipped', icon: Truck },
      { id: 'out_for_delivery', label: 'Out for Delivery', icon: Truck },
      { id: 'delivered', label: 'Delivered', icon: MapPin },
    ];

    const currentIndex = steps.findIndex(step => step.id === status);
    return steps.map((step, index) => ({
      ...step,
      completed: index <= currentIndex,
      active: index === currentIndex,
    }));
  };

  const statusSteps = getStatusSteps(order.status);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Order Details - #{order.order_number || order.id}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Order Header */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Hash className="h-4 w-4" />
                    <span className="font-medium">Order #{order.order_number || order.id}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    Placed on {format(new Date(order.created_at), 'MMMM dd, yyyy')}
                  </div>
                </div>
                <OrderStatusBadge status={order.status} showIcon size="lg" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Total Amount</p>
                  <p className="font-semibold text-lg">KSh {getOrderTotal().toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Subtotal</p>
                  <p className="font-medium">KSh {(order.subtotal || 0).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Delivery Fee</p>
                  <p className="font-medium">KSh {(order.delivery_fee || 0).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Payment Method</p>
                  <div className="flex items-center gap-1">
                    <CreditCard className="h-4 w-4" />
                    <span className="font-medium capitalize">{order.payment_method}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Delivery Confirmation Section */}
          <DeliveryConfirmation 
            order={order}
            onConfirm={() => {
              onClose();
              // Refresh parent component
              window.location.reload();
            }}
          />

          {/* Order Progress */}
          <Card>
            <CardHeader>
              <CardTitle>Order Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {statusSteps.map((step, index) => {
                  const Icon = step.icon;
                  return (
                    <div key={step.id} className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                        step.completed 
                          ? 'bg-primary border-primary text-white' 
                          : step.active
                          ? 'border-primary text-primary bg-primary/10'
                          : 'border-muted text-muted-foreground'
                      }`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <p className={`font-medium ${step.active ? 'text-primary' : ''}`}>
                          {step.label}
                        </p>
                         {step.active && (
                          <p className="text-sm text-muted-foreground">
                            {step.id === 'pending' && 'We have received your order'}
                            {step.id === 'confirmed' && 'Your order has been confirmed'}
                            {step.id === 'processing' && 'Your order is being prepared'}
                            {step.id === 'shipped' && 'Your order is on the way'}
                            {step.id === 'out_for_delivery' && 'Order is out for delivery'}
                            {step.id === 'delivered' && 'Order delivered successfully'}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Order Items */}
          <Card>
            <CardHeader>
              <CardTitle>Order Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Array.isArray(order.items) ? order.items.map((item: any, index: number) => {
                  const itemName = item.name || item.product?.name || 'Unknown Product';
                  const itemPrice = item.price || item.product?.price || 0;
                  const itemImage = item.image || item.product?.image || '/placeholder.svg';
                  const itemQty = item.quantity || 1;
                  return (
                  <div key={index} className="flex items-center gap-4 p-3 border rounded-lg">
                    <img 
                      src={itemImage} 
                      alt={itemName} 
                      className="w-16 h-16 object-cover rounded"
                    />
                    <div className="flex-1">
                      <h4 className="font-medium">{itemName}</h4>
                      <p className="text-sm text-muted-foreground">
                        Quantity: {itemQty}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Price: KSh {itemPrice.toLocaleString()} each
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">
                        KSh {(itemPrice * itemQty).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  );
                }) : (
                  <p className="text-muted-foreground">No items found</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Shipping Information */}
          {order.shipping_info && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Shipping Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      <span className="font-medium">{order.shipping_info.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      <span>{order.shipping_info.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      <span>{order.shipping_info.email}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div>
                      <p className="text-sm text-muted-foreground">Delivery Address</p>
                      <p className="font-medium">{order.shipping_info.address}</p>
                      <p>{order.shipping_info.city}, {order.shipping_info.county}</p>
                      {order.shipping_info.landmarks && (
                        <p className="text-sm text-muted-foreground">
                          Landmarks: {order.shipping_info.landmarks}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 flex-wrap">
            <ReceiptModal order={order} />
            {onTrackOrder && order.status !== 'delivered' && order.status !== 'cancelled' && (
              <Button
                onClick={() => onTrackOrder(order)}
                className="flex items-center gap-2"
              >
                <Package className="h-4 w-4" />
                Track Package
              </Button>
            )}
            {onContactSupport && (
              <Button
                variant="outline"
                onClick={onContactSupport}
                className="flex items-center gap-2"
              >
                <Phone className="h-4 w-4" />
                Contact Support
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default OrderDetailModal;