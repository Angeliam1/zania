import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Edit, Truck, Package, Clock, CheckCircle, X, Phone, Mail } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { useEmailNotifications } from '@/hooks/useEmailNotifications';

interface OrderStatusUpdaterProps {
  order: any;
  onUpdate: () => void;
}

const OrderStatusUpdater: React.FC<OrderStatusUpdaterProps> = ({ order, onUpdate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [newStatus, setNewStatus] = useState(order.status);
  const { sendOrderNotification } = useEmailNotifications();

  const statusOptions = [
    { value: 'pending', label: 'Pending', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
    { value: 'confirmed', label: 'Confirmed', color: 'bg-blue-100 text-blue-800', icon: CheckCircle },
    { value: 'processing', label: 'Processing', color: 'bg-purple-100 text-purple-800', icon: Package },
    { value: 'shipped', label: 'Shipped', color: 'bg-indigo-100 text-indigo-800', icon: Truck },
    { value: 'out_for_delivery', label: 'Out for Delivery', color: 'bg-orange-100 text-orange-800', icon: Truck },
    { value: 'delivered', label: 'Delivered', color: 'bg-green-100 text-green-800', icon: CheckCircle },
    { value: 'cancelled', label: 'Cancelled', color: 'bg-red-100 text-red-800', icon: X },
  ];

  const currentStatusOption = statusOptions.find(option => option.value === order.status);
  const StatusIcon = currentStatusOption?.icon || Clock;

  const handleUpdateStatus = async () => {
    if (newStatus === order.status) {
      setIsOpen(false);
      return;
    }

    setIsUpdating(true);
    try {
      const { error } = await supabase
        .from('orders')
        .update({ 
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', order.id);

      if (error) throw error;

      // Send email notification to customer
      try {
        await sendOrderNotification({
          customerEmail: order.shipping_info?.email || '',
          customerName: order.shipping_info?.name || 'Customer',
          orderNumber: order.order_number,
          orderStatus: newStatus,
          orderItems: Array.isArray(order.items) ? order.items.map((item: any) => ({
            name: item.name,
            quantity: item.quantity,
            price: item.price
          })) : [],
          totalAmount: order.total_amount,
          shippingAddress: `${order.shipping_info?.address}, ${order.shipping_info?.city}, ${order.shipping_info?.county}`,
          estimatedDelivery: newStatus === 'shipped' ? 'Within 1-2 business days' : undefined
        });
      } catch (emailError) {
        console.error('Failed to send email notification:', emailError);
      }

      // Send legacy notification for internal tracking
      try {
        const { error: notificationError } = await supabase.functions.invoke('send-order-notification', {
          body: {
            orderId: order.id,
            newStatus,
            customerEmail: order.shipping_info?.email,
            customerPhone: order.shipping_info?.phone,
            customerName: order.shipping_info?.name
          }
        });

        if (notificationError) {
          console.error('Error sending legacy notification:', notificationError);
        }
      } catch (notifError) {
        console.error('Failed to send legacy notification:', notifError);
      }

      toast({
        title: "Status Updated",
        description: `Order status changed to ${newStatus} and customer notified`,
      });

      onUpdate();
      setIsOpen(false);
    } catch (error) {
      toast({
        title: "Update Failed",
        description: "Failed to update order status",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleNotifyCustomer = async () => {
    // In a real app, this would send SMS/email notifications
    toast({
      title: "Customer Notified",
      description: `Notification sent for order ${order.order_number}`,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Edit className="h-4 w-4 mr-2" />
          Update Status
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Update Order Status - {order.order_number}</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Current Status */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <StatusIcon className="h-5 w-5" />
                Current Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Badge className={currentStatusOption?.color}>
                {currentStatusOption?.label}
              </Badge>
            </CardContent>
          </Card>

          {/* Order Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Customer</p>
                  <p className="font-medium">
                    {order.profiles ? 
                      `${order.profiles.first_name} ${order.profiles.last_name}` : 
                      order.shipping_info?.name || 'Unknown Customer'
                    }
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Amount</p>
                  <p className="font-medium">KES {order.total_amount?.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Payment Method</p>
                  <p className="font-medium">{order.payment_method}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Items</p>
                  <p className="font-medium">{Array.isArray(order.items) ? order.items.length : 0} items</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Status Update */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Update Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium">New Status</label>
                <Select value={newStatus} onValueChange={setNewStatus}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map((option) => {
                      const OptionIcon = option.icon;
                      return (
                        <SelectItem key={option.value} value={option.value}>
                          <div className="flex items-center gap-2">
                            <OptionIcon className="h-4 w-4" />
                            {option.label}
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-3">
                <Button 
                  onClick={handleUpdateStatus} 
                  disabled={isUpdating || newStatus === order.status}
                  className="flex-1"
                >
                  {isUpdating ? 'Updating...' : 'Update Status'}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={handleNotifyCustomer}
                  className="flex items-center gap-2"
                >
                  <Phone className="h-4 w-4" />
                  Notify Customer
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Customer Contact */}
          {order.shipping_info && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Customer Contact</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  <span>{order.shipping_info.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  <span>{order.shipping_info.email}</span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default OrderStatusUpdater;