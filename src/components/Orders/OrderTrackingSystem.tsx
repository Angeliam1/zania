import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Package, 
  Truck, 
  CheckCircle, 
  Clock, 
  MapPin, 
  Search,
  Calendar,
  CreditCard
} from 'lucide-react';
import { useOrders } from '@/hooks/useOrders';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/context/LanguageContext';
import { toast } from '@/hooks/use-toast';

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
}

interface TrackingEvent {
  id: string;
  timestamp: string;
  status: string;
  description: string;
  location?: string;
}

const OrderTrackingSystem = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { getOrderByNumber } = useOrders();
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [trackingEvents, setTrackingEvents] = useState<TrackingEvent[]>([]);

  useEffect(() => {
    if (user) {
      fetchUserOrders();
    }
  }, [user]);

  const fetchUserOrders = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data?.map(order => ({
        ...order,
        items: Array.isArray(order.items) ? order.items : [],
        shipping_info: order.shipping_info || {}
      })) || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast({
        title: t('general.error'),
        description: 'Failed to load orders',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const trackOrder = async (orderNumber?: string) => {
    const orderToTrack = orderNumber || trackingNumber;
    if (!orderToTrack) return;

    try {
      setLoading(true);
      
      // Find order by order number
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .select('*')
        .eq('order_number', orderToTrack)
        .single();

      if (orderError) {
        toast({
          title: t('general.error'),
          description: 'Order not found',
          variant: 'destructive'
        });
        return;
      }

      const transformedOrder = {
        ...orderData,
        items: Array.isArray(orderData.items) ? orderData.items : [],
        shipping_info: orderData.shipping_info || {}
      };

      setSelectedOrder(transformedOrder);
      generateTrackingEvents(transformedOrder);

    } catch (error) {
      console.error('Error tracking order:', error);
      toast({
        title: t('general.error'),
        description: 'Failed to track order',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const generateTrackingEvents = (order: Order) => {
    const events: TrackingEvent[] = [];
    const createdDate = new Date(order.created_at);
    
    // Order placed
    events.push({
      id: '1',
      timestamp: order.created_at,
      status: 'placed',
      description: 'Order placed successfully',
      location: 'Digital Den Store'
    });

    // Order confirmed (1 hour after)
    const confirmedDate = new Date(createdDate.getTime() + 60 * 60 * 1000);
    events.push({
      id: '2',
      timestamp: confirmedDate.toISOString(),
      status: 'confirmed',
      description: 'Order confirmed and being prepared',
      location: 'Digital Den Warehouse'
    });

    // If order is not pending, add more events
    if (order.status !== 'pending') {
      // Processing (6 hours after)
      const processingDate = new Date(createdDate.getTime() + 6 * 60 * 60 * 1000);
      events.push({
        id: '3',
        timestamp: processingDate.toISOString(),
        status: 'processing',
        description: 'Order is being processed and packaged',
        location: 'Digital Den Fulfillment Center'
      });

      // Shipped (1 day after)
      const shippedDate = new Date(createdDate.getTime() + 24 * 60 * 60 * 1000);
      events.push({
        id: '4',
        timestamp: shippedDate.toISOString(),
        status: 'shipped',
        description: 'Order has been shipped',
        location: 'Nairobi Distribution Center'
      });
    }

    // If delivered
    if (order.status === 'delivered') {
      const deliveredDate = new Date(createdDate.getTime() + 48 * 60 * 60 * 1000);
      events.push({
        id: '5',
        timestamp: deliveredDate.toISOString(),
        status: 'delivered',
        description: 'Order delivered successfully',
        location: order.shipping_info?.address || 'Delivery Address'
      });
    }

    setTrackingEvents(events);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'placed':
      case 'confirmed':
        return <Clock className="w-5 h-5" />;
      case 'processing':
        return <Package className="w-5 h-5" />;
      case 'shipped':
        return <Truck className="w-5 h-5" />;
      case 'delivered':
        return <CheckCircle className="w-5 h-5" />;
      default:
        return <Clock className="w-5 h-5" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'placed':
      case 'confirmed':
        return 'bg-blue-500';
      case 'processing':
        return 'bg-yellow-500';
      case 'shipped':
        return 'bg-purple-500';
      case 'delivered':
        return 'bg-green-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getOrderStatusBadge = (status: string) => {
    const variants = {
      pending: 'secondary',
      confirmed: 'default',
      processing: 'secondary',
      shipped: 'default',
      delivered: 'default',
      cancelled: 'destructive'
    };

    return (
      <Badge variant={variants[status] || 'secondary'} className="capitalize">
        {status}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Track Order by Number */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="w-5 h-5" />
            {t('orders.track')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="Enter order number..."
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              className="flex-1"
            />
            <Button 
              onClick={() => trackOrder()}
              disabled={!trackingNumber || loading}
            >
              {loading ? t('general.loading') : t('orders.track')}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* User's Orders List */}
      {user && (
        <Card>
          <CardHeader>
            <CardTitle>{t('orders.title')}</CardTitle>
          </CardHeader>
          <CardContent>
            {loading && orders.length === 0 ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="mt-2 text-muted-foreground">{t('general.loading')}</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>{t('orders.noOrders')}</p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <Card key={order.id} className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{order.order_number}</span>
                            {getOrderStatusBadge(order.status)}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {new Date(order.created_at).toLocaleDateString()}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">
                            KSh {order.total_amount.toLocaleString()}
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => trackOrder(order.order_number)}
                            className="mt-2"
                          >
                            {t('orders.track')}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Order Tracking Details */}
      {selectedOrder && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Order Details - {selectedOrder.order_number}</span>
              {getOrderStatusBadge(selectedOrder.status)}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Order Summary */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="font-semibold">Order Information</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Order Date:</span>
                    <span>{new Date(selectedOrder.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Payment Method:</span>
                    <span className="capitalize">{selectedOrder.payment_method}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Amount:</span>
                    <span className="font-medium">KSh {selectedOrder.total_amount.toLocaleString()}</span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <h3 className="font-semibold">Shipping Information</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <div>{selectedOrder.shipping_info?.name}</div>
                      <div className="text-muted-foreground">
                        {selectedOrder.shipping_info?.address}
                      </div>
                      <div className="text-muted-foreground">
                        {selectedOrder.shipping_info?.phone}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Tracking Timeline */}
            <div className="space-y-4">
              <h3 className="font-semibold">Tracking Timeline</h3>
              <div className="space-y-4">
                {trackingEvents.map((event, index) => (
                  <div key={event.id} className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-full ${getStatusColor(event.status)} flex items-center justify-center text-white`}>
                      {getStatusIcon(event.status)}
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium capitalize">{event.description}</span>
                        <span className="text-sm text-muted-foreground">
                          {new Date(event.timestamp).toLocaleString()}
                        </span>
                      </div>
                      {event.location && (
                        <div className="text-sm text-muted-foreground flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {event.location}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Order Items */}
            <div className="space-y-4">
              <h3 className="font-semibold">Order Items</h3>
              <div className="space-y-3">
                {selectedOrder.items.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-background rounded flex items-center justify-center text-2xl">
                        📦
                      </div>
                      <div>
                        <div className="font-medium">{item.name}</div>
                        <div className="text-sm text-muted-foreground">
                          Quantity: {item.quantity}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">
                        KSh {(item.price * item.quantity).toLocaleString()}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        KSh {item.price.toLocaleString()} each
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default OrderTrackingSystem;