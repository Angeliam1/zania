import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, Search, Plus } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useOrders } from '@/hooks/useOrders';
import { toast } from '@/hooks/use-toast';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import OrderSummaryCard from '@/components/Orders/OrderSummaryCard';
import OrderDetailModal from '@/components/Orders/OrderDetailModal';

const OrdersPage = () => {
  const { user } = useAuth();
  const { orders, loading, getOrderByNumber } = useOrders();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [isTracking, setIsTracking] = useState(false);

  // Filter orders based on search and status
  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.order_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.payment_method?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleViewDetails = (order: any) => {
    setSelectedOrder(order);
    setIsDetailModalOpen(true);
  };

  const handleTrackOrder = async (order: any) => {
    toast({
      title: "Tracking Update",
      description: `Your order ${order.order_number} is being tracked`,
    });
  };

  const handleContactSupport = () => {
    window.open('https://wa.me/254725333337', '_blank');
  };

  const handleTrackByNumber = async () => {
    if (!trackingNumber.trim()) {
      toast({
        title: "Enter Order Number",
        description: "Please enter an order number to track",
        variant: "destructive",
      });
      return;
    }

    setIsTracking(true);
    try {
      const order = await getOrderByNumber(trackingNumber);
      if (order) {
        setSelectedOrder(order);
        setIsDetailModalOpen(true);
        setTrackingNumber('');
      } else {
        toast({
          title: "Order Not Found",
          description: "No order found with that number",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to track order",
        variant: "destructive",
      });
    } finally {
      setIsTracking(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="py-16">
          <div className="container mx-auto px-4 text-center">
            <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Please Login</h2>
            <p className="text-muted-foreground mb-6">
              You need to be logged in to view your orders
            </p>
            <Button>Login</Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />
      
      <div className="py-8">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-4">My Orders</h1>
            <p className="text-muted-foreground">
              Track and manage your orders
            </p>
          </div>

          {/* Track Order by Number */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5" />
                Track Order
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-3">
                <Input
                  placeholder="Enter order number (e.g., DD-1234567890-ABCD)"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  className="flex-1"
                />
                <Button 
                  onClick={handleTrackByNumber}
                  disabled={isTracking}
                >
                  {isTracking ? 'Tracking...' : 'Track Order'}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Filters */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Search orders..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Orders</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="processing">Processing</SelectItem>
                    <SelectItem value="shipped">Shipped</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Orders List */}
          {loading ? (
            <div className="text-center py-8">
              <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4 animate-spin" />
              <p>Loading your orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="text-center py-16">
              <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">
                {orders.length === 0 ? 'No orders yet' : 'No orders match your search'}
              </h3>
              <p className="text-muted-foreground mb-6">
                {orders.length === 0 
                  ? 'Start shopping to see your orders here' 
                  : 'Try adjusting your search filters'
                }
              </p>
              {orders.length === 0 && (
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Start Shopping
                </Button>
              )}
            </div>
          ) : (
            <div className="grid gap-6">
              {filteredOrders.map((order) => (
                <OrderSummaryCard
                  key={order.id}
                  order={order}
                  onViewDetails={handleViewDetails}
                  onTrackOrder={handleTrackOrder}
                  onContactSupport={handleContactSupport}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <Footer />

      {/* Order Detail Modal */}
      <OrderDetailModal
        order={selectedOrder}
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedOrder(null);
        }}
        onTrackOrder={handleTrackOrder}
        onContactSupport={handleContactSupport}
      />
    </div>
  );
};

export default OrdersPage;