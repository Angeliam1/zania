import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Package, 
  Truck, 
  CheckCircle, 
  Clock, 
  MapPin, 
  Search,
  Phone,
  ShoppingBag,
  AlertCircle,
  Calendar,
  CreditCard,
  RefreshCw
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { format, addDays } from 'date-fns';

interface Order {
  id: string;
  order_number: string;
  status: string;
  total_amount: number;
  created_at: string;
  updated_at: string;
  payment_method: string;
  shipping_info: any;
  items: any[];
  delivery_code?: string;
}

interface TrackingStep {
  id: string;
  status: string;
  label: string;
  description: string;
  timestamp?: string;
  isCompleted: boolean;
  isActive: boolean;
  icon: React.ReactNode;
}

const PublicOrderTracker = () => {
  const { toast } = useToast();
  const [orderNumber, setOrderNumber] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [trackingSteps, setTrackingSteps] = useState<TrackingStep[]>([]);
  const [error, setError] = useState('');
  const [isLiveUpdating, setIsLiveUpdating] = useState(false);

  const statusFlow = [
    { status: 'pending', label: 'Order Placed', description: 'Your order has been received' },
    { status: 'confirmed', label: 'Confirmed', description: 'Order confirmed and being prepared' },
    { status: 'processing', label: 'Processing', description: 'Your order is being packaged' },
    { status: 'shipped', label: 'Shipped', description: 'Order has been dispatched' },
    { status: 'out_for_delivery', label: 'Out for Delivery', description: 'Your order is on the way' },
    { status: 'delivered', label: 'Delivered', description: 'Order delivered successfully' },
  ];

  const getStatusIcon = (status: string, isCompleted: boolean) => {
    const className = `w-5 h-5 ${isCompleted ? 'text-white' : 'text-muted-foreground'}`;
    
    switch (status) {
      case 'pending':
        return <ShoppingBag className={className} />;
      case 'confirmed':
        return <CheckCircle className={className} />;
      case 'processing':
        return <Package className={className} />;
      case 'shipped':
      case 'out_for_delivery':
        return <Truck className={className} />;
      case 'delivered':
        return <CheckCircle className={className} />;
      default:
        return <Clock className={className} />;
    }
  };

  const generateTrackingSteps = (orderData: Order): TrackingStep[] => {
    const currentIndex = statusFlow.findIndex(s => s.status === orderData.status);
    const createdDate = new Date(orderData.created_at);
    
    // Handle cancelled orders specially
    if (orderData.status === 'cancelled') {
      return [{
        id: 'cancelled',
        status: 'cancelled',
        label: 'Order Cancelled',
        description: 'This order has been cancelled',
        timestamp: orderData.updated_at,
        isCompleted: true,
        isActive: true,
        icon: <AlertCircle className="w-5 h-5 text-white" />
      }];
    }
    
    return statusFlow.map((step, index) => {
      const isCompleted = index <= currentIndex;
      const isActive = index === currentIndex;
      
      // Calculate estimated timestamp for each step
      let timestamp: string | undefined;
      if (isCompleted) {
        const hoursToAdd = index * 6; // Each step ~6 hours apart
        timestamp = new Date(createdDate.getTime() + hoursToAdd * 60 * 60 * 1000).toISOString();
      }
      
      return {
        id: step.status,
        status: step.status,
        label: step.label,
        description: step.description,
        timestamp,
        isCompleted,
        isActive,
        icon: getStatusIcon(step.status, isCompleted)
      };
    });
  };

  const getEstimatedDelivery = (order: Order): string => {
    const createdDate = new Date(order.created_at);
    
    switch (order.status) {
      case 'pending':
      case 'confirmed':
        return format(addDays(createdDate, 3), 'MMM dd, yyyy');
      case 'processing':
        return format(addDays(createdDate, 2), 'MMM dd, yyyy');
      case 'shipped':
        return format(addDays(createdDate, 1), 'MMM dd, yyyy');
      case 'out_for_delivery':
        return 'Today';
      case 'delivered':
        return 'Delivered';
      default:
        return 'TBD';
    }
  };

  const trackOrder = async () => {
    if (!orderNumber.trim()) {
      setError('Please enter your order number');
      return;
    }
    
    if (!phoneNumber.trim()) {
      setError('Please enter your phone number for verification');
      return;
    }

    setError('');
    setLoading(true);
    setOrder(null);

    try {
      // Search for the order
      const { data, error: fetchError } = await supabase
        .from('orders')
        .select('*')
        .eq('order_number', orderNumber.trim())
        .single();

      if (fetchError || !data) {
        setError('Order not found. Please check your order number.');
        return;
      }

      // Verify phone number matches
      const shippingInfo = data.shipping_info as Record<string, unknown> | null;
      const orderPhone = (shippingInfo?.phone as string)?.replace(/\D/g, '') || '';
      const inputPhone = phoneNumber.replace(/\D/g, '');
      
      // Check if the last 9 digits match (to handle country code differences)
      const orderPhoneLast9 = orderPhone?.slice(-9);
      const inputPhoneLast9 = inputPhone.slice(-9);
      
      if (orderPhoneLast9 !== inputPhoneLast9) {
        setError('Phone number does not match our records. Please check and try again.');
        return;
      }

      const transformedOrder = {
        ...data,
        items: Array.isArray(data.items) ? data.items : [],
        shipping_info: data.shipping_info || {}
      };

      setOrder(transformedOrder);
      setTrackingSteps(generateTrackingSteps(transformedOrder));

      toast({
        title: "Order Found",
        description: `Tracking order #${data.order_number}`,
      });

      // Set up real-time subscription for this order
      setIsLiveUpdating(true);

    } catch (err) {
      console.error('Error tracking order:', err);
      setError('Failed to track order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Real-time subscription for order updates
  useEffect(() => {
    if (!order?.id) return;

    const channel = supabase
      .channel(`order-${order.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `id=eq.${order.id}`,
        },
        (payload) => {
          console.log('Order update received:', payload);
          const updatedOrder = {
            ...payload.new,
            items: Array.isArray(payload.new.items) ? payload.new.items : [],
            shipping_info: payload.new.shipping_info || {}
          } as Order;
          
          setOrder(updatedOrder);
          setTrackingSteps(generateTrackingSteps(updatedOrder));
          
          toast({
            title: "Order Updated",
            description: `Status changed to: ${updatedOrder.status.replace(/_/g, ' ')}`,
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
      setIsLiveUpdating(false);
    };
  }, [order?.id]);

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'delivered': return 'default';
      case 'shipped':
      case 'out_for_delivery': return 'secondary';
      case 'cancelled': return 'destructive';
      default: return 'outline';
    }
  };

  return (
    <div className="space-y-6">
      {/* Track Order Form */}
      <Card className="border-primary/20">
        <CardHeader className="text-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">Track Your Order</CardTitle>
          <CardDescription>
            Enter your order number and phone number to see your delivery status
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="orderNumber">Order Number</Label>
              <Input
                id="orderNumber"
                placeholder="e.g., ORD-2024-XXXXX"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                className="text-center font-mono"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="phone"
                  placeholder="e.g., 0712345678"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>
          
          {error && (
            <div className="flex items-center gap-2 text-destructive text-sm p-3 bg-destructive/10 rounded-lg">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}
          
          <Button 
            onClick={trackOrder} 
            disabled={loading}
            className="w-full"
            size="lg"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                Tracking...
              </>
            ) : (
              <>
                <Search className="w-4 h-4 mr-2" />
                Track Order
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Order Details & Timeline */}
      {order && (
        <>
          {/* Order Summary Card */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl">Order #{order.order_number}</CardTitle>
                  <CardDescription>
                    Placed on {format(new Date(order.created_at), 'MMMM dd, yyyy')}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  {isLiveUpdating && (
                    <Badge variant="outline" className="text-xs flex items-center gap-1">
                      <RefreshCw className="w-3 h-3 animate-spin" />
                      Live
                    </Badge>
                  )}
                  <Badge variant={getStatusBadgeVariant(order.status)} className="capitalize text-sm">
                    {order.status.replace(/_/g, ' ')}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <Calendar className="w-5 h-5 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">Est. Delivery</p>
                    <p className="font-medium">{getEstimatedDelivery(order)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <CreditCard className="w-5 h-5 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">Payment</p>
                    <p className="font-medium capitalize">{order.payment_method}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <Package className="w-5 h-5 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">Total</p>
                    <p className="font-medium">KSh {order.total_amount.toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {/* Delivery Code (if available) */}
              {order.delivery_code && order.status === 'out_for_delivery' && (
                <div className="mt-4 p-4 bg-primary/10 rounded-lg border border-primary/20">
                  <p className="text-sm text-muted-foreground mb-1">Delivery Verification Code</p>
                  <p className="text-2xl font-bold font-mono text-primary">{order.delivery_code}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Share this code with the delivery person to confirm receipt
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Tracking Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Delivery Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative">
                {trackingSteps.map((step, index) => (
                  <div key={step.id} className="relative flex items-start gap-4 pb-8 last:pb-0">
                    {/* Vertical Line */}
                    {index < trackingSteps.length - 1 && (
                      <div 
                        className={`absolute left-5 top-10 w-0.5 h-full -translate-x-1/2 ${
                          step.isCompleted ? 'bg-primary' : 'bg-muted'
                        }`}
                      />
                    )}
                    
                    {/* Icon Circle */}
                    <div 
                      className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                        step.isCompleted 
                          ? step.isActive 
                            ? 'bg-primary ring-4 ring-primary/20' 
                            : 'bg-primary'
                          : 'bg-muted border-2 border-muted-foreground/20'
                      }`}
                    >
                      {step.icon}
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1 min-w-0 pt-1">
                      <div className="flex items-center justify-between">
                        <h4 className={`font-medium ${step.isCompleted ? 'text-foreground' : 'text-muted-foreground'}`}>
                          {step.label}
                        </h4>
                        {step.timestamp && (
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(step.timestamp), 'MMM dd, HH:mm')}
                          </span>
                        )}
                      </div>
                      <p className={`text-sm ${step.isCompleted ? 'text-muted-foreground' : 'text-muted-foreground/50'}`}>
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Order Items */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Order Items ({order.items.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {order.items.map((item, index) => (
                  <div key={index} className="flex items-center gap-4 p-3 bg-muted/30 rounded-lg">
                    <div className="w-16 h-16 bg-background rounded-lg flex items-center justify-center overflow-hidden">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <Package className="w-8 h-8 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium truncate">{item.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        Qty: {item.quantity} × KSh {item.price?.toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">
                        KSh {((item.price || 0) * (item.quantity || 1)).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              
              <Separator className="my-4" />
              
              <div className="flex justify-between items-center">
                <span className="font-medium">Total Amount</span>
                <span className="text-xl font-bold text-primary">
                  KSh {order.total_amount.toLocaleString()}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Shipping Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Delivery Address
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p className="font-medium">{order.shipping_info?.name}</p>
                <p className="text-muted-foreground">{order.shipping_info?.phone}</p>
                <p className="text-muted-foreground">
                  {order.shipping_info?.address}, {order.shipping_info?.city}
                </p>
                <p className="text-muted-foreground">{order.shipping_info?.county}</p>
                {order.shipping_info?.landmarks && (
                  <p className="text-sm text-muted-foreground">
                    Landmarks: {order.shipping_info.landmarks}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};

export default PublicOrderTracker;
