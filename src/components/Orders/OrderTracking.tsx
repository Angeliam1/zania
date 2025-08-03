import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Package, Truck, MapPin, Clock, Phone, MessageCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { toast } from '@/hooks/use-toast';

const OrderTracking = () => {
  const { orders } = useAuth();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      case 'shipped': return 'bg-purple-100 text-purple-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusSteps = (status: string) => {
    const steps = [
      { id: 'pending', label: 'Order Placed', icon: Package },
      { id: 'processing', label: 'Processing', icon: Clock },
      { id: 'shipped', label: 'Shipped', icon: Truck },
      { id: 'delivered', label: 'Delivered', icon: MapPin },
    ];

    const currentIndex = steps.findIndex(step => step.id === status);
    return steps.map((step, index) => ({
      ...step,
      completed: index <= currentIndex,
      active: index === currentIndex,
    }));
  };

  const handleTrackPackage = (orderId: string) => {
    toast({
      title: "Tracking update",
      description: `Your package #${orderId} is on its way! Estimated delivery: Tomorrow`,
    });
  };

  const handleContactSupport = () => {
    window.open('https://wa.me/254725333337', '_blank');
  };

  if (orders.length === 0) {
    return (
      <div className="py-16">
        <div className="container mx-auto px-4 text-center">
          <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">No orders yet</h2>
          <p className="text-muted-foreground mb-6">
            Start shopping to see your orders here
          </p>
          <Button>Browse Products</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="py-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Track Your Orders</h2>
          <p className="text-muted-foreground">
            Monitor your purchases and delivery status
          </p>
        </div>

        <div className="max-w-4xl mx-auto space-y-6">
          {orders.map((order) => {
            const statusSteps = getStatusSteps(order.status);
            
            return (
              <Card key={order.id} className="overflow-hidden">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        Order #{order.id}
                        <Badge className={getStatusColor(order.status)}>
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </Badge>
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        Placed on {order.createdAt.toLocaleDateString('en-GB')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">KSh {order.total.toLocaleString()}</p>
                      <p className="text-sm text-muted-foreground">
                        {order.items.length} item{order.items.length > 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-6">
                  {/* Order Items */}
                  <div>
                    <h4 className="font-medium mb-3">Items Ordered</h4>
                    <div className="space-y-3">
                      {order.items.map((item) => (
                        <div key={item.product.id} className="flex items-center gap-4">
                          <img
                            src={item.product.image}
                            alt={item.product.name}
                            className="w-12 h-12 object-cover rounded"
                          />
                          <div className="flex-1">
                            <p className="font-medium text-sm">{item.product.name}</p>
                            <p className="text-xs text-muted-foreground">
                              Qty: {item.quantity} × KSh {item.product.price.toLocaleString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  {/* Tracking Progress */}
                  <div>
                    <h4 className="font-medium mb-4">Delivery Progress</h4>
                    <div className="relative">
                      {statusSteps.map((step, index) => {
                        const Icon = step.icon;
                        return (
                          <div key={step.id} className="flex items-center gap-4 mb-4 last:mb-0">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                              step.completed ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'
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
                                  {step.id === 'processing' && 'Your order is being prepared'}
                                  {step.id === 'shipped' && 'Your order is on the way'}
                                  {step.id === 'delivered' && 'Order delivered successfully'}
                                </p>
                              )}
                            </div>
                            {index < statusSteps.length - 1 && (
                              <div className={`absolute left-5 w-px h-8 ${
                                step.completed ? 'bg-primary' : 'bg-muted'
                              }`} style={{ top: `${(index + 1) * 72 - 32}px` }} />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Expected Delivery */}
                  {order.deliveryDate && order.status !== 'delivered' && (
                    <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
                      <div className="flex items-center gap-2">
                        <Clock className="h-5 w-5 text-blue-600" />
                        <div>
                          <p className="font-medium text-blue-800 dark:text-blue-200">
                            Expected Delivery
                          </p>
                          <p className="text-sm text-blue-600 dark:text-blue-300">
                            {order.deliveryDate.toLocaleDateString('en-GB', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleTrackPackage(order.id)}
                      className="flex items-center gap-2"
                    >
                      <Package className="h-4 w-4" />
                      Track Package
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleContactSupport}
                      className="flex items-center gap-2"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Contact Support
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Support Section */}
        <div className="mt-12 text-center">
          <Card className="max-w-md mx-auto">
            <CardContent className="pt-6">
              <h3 className="font-semibold mb-2">Need Help?</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Our customer support team is here to help with your orders
              </p>
              <div className="space-y-2">
                <Button variant="outline" size="sm" className="w-full" onClick={handleContactSupport}>
                  <MessageCircle className="h-4 w-4 mr-2" />
                  WhatsApp Support
                </Button>
                <Button variant="outline" size="sm" className="w-full">
                  <Phone className="h-4 w-4 mr-2" />
                  Call: +254 725 333 337
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default OrderTracking;