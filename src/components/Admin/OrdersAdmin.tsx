import React, { useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Package, Search, Filter, Eye, Edit, Truck, AlertTriangle, Receipt, Mail } from 'lucide-react';
import OrderStatusUpdater from './OrderStatusUpdater';
import { ExportButton } from './ExportButton';
import { useOrders } from '@/hooks/useOrders';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import ReceiptModal from '@/components/Receipt/ReceiptModal';
import { buildReceiptData, sendReceiptEmail } from '@/utils/receiptUtils';

// Helper to get local orders from all devices (shared via admin sync)
const getLocalOrders = (): any[] => {
  try {
    const raw = localStorage.getItem('dd_orders');
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
};

// Helper to get admin-synced orders (orders received from other devices)
const getAdminSyncedOrders = (): any[] => {
  try {
    const raw = localStorage.getItem('dd_admin_orders');
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
};

const OrdersAdmin = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isOrderDialogOpen, setIsOrderDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [usingLocalFallback, setUsingLocalFallback] = useState(false);
  
  // Fetch all orders for admin (needs admin hook)
  const [allOrders, setAllOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAllOrders = useCallback(async () => {
    try {
      setLoading(true);
      setUsingLocalFallback(false);
      
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching orders from Supabase:', error);
        // Fall back to localStorage orders
        const localOrders = [...getLocalOrders(), ...getAdminSyncedOrders()];
        const uniqueOrders = localOrders.filter((order, index, self) => 
          index === self.findIndex(o => o.order_number === order.order_number)
        );
        setAllOrders(uniqueOrders);
        setUsingLocalFallback(true);
        
        if (uniqueOrders.length > 0) {
          toast({
            title: "Using Local Orders",
            description: `Showing ${uniqueOrders.length} orders from local storage (database unavailable)`,
          });
        }
      } else if (data && data.length > 0) {
        setAllOrders(data);
      } else {
        // Supabase returned empty - check localStorage
        const localOrders = [...getLocalOrders(), ...getAdminSyncedOrders()];
        const uniqueOrders = localOrders.filter((order, index, self) => 
          index === self.findIndex(o => o.order_number === order.order_number)
        );
        
        if (uniqueOrders.length > 0) {
          setAllOrders(uniqueOrders);
          setUsingLocalFallback(true);
        } else {
          setAllOrders([]);
        }
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      // Fall back to localStorage
      const localOrders = [...getLocalOrders(), ...getAdminSyncedOrders()];
      setAllOrders(localOrders);
      setUsingLocalFallback(localOrders.length > 0);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchAllOrders();
  }, [fetchAllOrders]);

  const handleInputChange = useCallback((field: string, value: string) => {
    if (field === 'search') {
      setSearchTerm(value);
    } else if (field === 'status') {
      setStatusFilter(value);
    }
  }, []);

  const updateOrderStatus = useCallback(async (orderId: string, newStatus: string) => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', orderId);

      if (error) throw error;

      toast({
        title: "Success!",
        description: "Order status updated successfully",
      });

      fetchAllOrders();
      setIsOrderDialogOpen(false);
    } catch (error) {
      toast({
        title: "Error",
        description: error.message || "Failed to update order status",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [fetchAllOrders]);

  const getStatusColor = useCallback((status: string) => {
    const colors = {
      pending: 'bg-warning text-warning-foreground',
      confirmed: 'bg-info text-info-foreground',
      processing: 'bg-primary text-primary-foreground',
      shipped: 'bg-secondary text-secondary-foreground',
      delivered: 'bg-success text-success-foreground',
      cancelled: 'bg-destructive text-destructive-foreground',
    };
    return colors[status] || 'bg-muted text-muted-foreground';
  }, []);

  const filteredOrders = useMemo(() => {
    return allOrders.filter(order => {
      const matchesSearch = order.order_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           order.payment_method.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [allOrders, searchTerm, statusFilter]);

  const OrderDetailsDialog = useMemo(() => (
    <Dialog open={isOrderDialogOpen} onOpenChange={setIsOrderDialogOpen}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Order Details - {selectedOrder?.order_number}</DialogTitle>
        </DialogHeader>
        {selectedOrder && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Customer ID</Label>
                <p className="text-sm text-muted-foreground">{selectedOrder.user_id}</p>
              </div>
              <div>
                <Label>Payment Method</Label>
                <p className="text-sm">{selectedOrder.payment_method}</p>
              </div>
              <div>
                <Label>Total Amount</Label>
                <p className="text-sm font-semibold">KES {selectedOrder.total_amount.toLocaleString()}</p>
              </div>
              <div>
                <Label>Status</Label>
                <Badge className={getStatusColor(selectedOrder.status)}>{selectedOrder.status}</Badge>
              </div>
            </div>

            <div>
              <Label>Shipping Information</Label>
              <div className="mt-2 p-3 bg-muted rounded-lg">
                {selectedOrder.shipping_info ? (
                  <div className="space-y-2">
                    <p><strong>Name:</strong> {selectedOrder.shipping_info.name}</p>
                    <p><strong>Phone:</strong> {selectedOrder.shipping_info.phone}</p>
                    <p><strong>Email:</strong> {selectedOrder.shipping_info.email}</p>
                    <p><strong>Address:</strong> {selectedOrder.shipping_info.address}</p>
                    <p><strong>City:</strong> {selectedOrder.shipping_info.city}</p>
                    <p><strong>County:</strong> {selectedOrder.shipping_info.county}</p>
                    {selectedOrder.shipping_info.landmarks && (
                      <p><strong>Landmarks:</strong> {selectedOrder.shipping_info.landmarks}</p>
                    )}
                  </div>
                ) : (
                  'No shipping information'
                )}
              </div>
            </div>

            <div>
              <Label>Order Items</Label>
              <div className="mt-2 space-y-3">
                {selectedOrder.items && Array.isArray(selectedOrder.items) ? 
                  selectedOrder.items.map((item: any, index: number) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                      <img 
                        src={item.product?.image || '/placeholder.svg'} 
                        alt={item.product?.name || 'Product'} 
                        className="w-12 h-12 object-cover rounded"
                      />
                      <div className="flex-1">
                        <h4 className="font-medium">{item.product?.name || 'Unknown Product'}</h4>
                        <p className="text-sm text-muted-foreground">
                          Quantity: {item.quantity} × KES {item.product?.price?.toLocaleString() || '0'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">
                          KES {((item.product?.price || 0) * (item.quantity || 0)).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  )) : (
                    <p className="text-muted-foreground">No items information</p>
                  )
                }
              </div>
            </div>

            <div>
              <Label>Update Status</Label>
              <div className="flex gap-2 mt-2">
                <Select 
                  value={selectedOrder.status} 
                  onValueChange={(value) => updateOrderStatus(selectedOrder.id, value)}
                >
                  <SelectTrigger className="flex-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="processing">Processing</SelectItem>
                    <SelectItem value="shipped">Shipped</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={async () => {
                    const receiptData = buildReceiptData(selectedOrder);
                    const email = selectedOrder.shipping_info?.email;
                    if (!email) {
                      toast({ title: 'No email', description: 'Customer has no email on file.', variant: 'destructive' });
                      return;
                    }
                    const ok = await sendReceiptEmail(receiptData, email);
                    toast({
                      title: ok ? 'Email sent!' : 'Failed',
                      description: ok ? `Receipt sent to ${email}` : 'Could not send email.',
                      variant: ok ? 'default' : 'destructive',
                    });
                  }}
                >
                  <Mail className="h-4 w-4 mr-1" /> Email Receipt
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  ), [isOrderDialogOpen, selectedOrder, getStatusColor, updateOrderStatus]);

  if (loading) {
    return <div>Loading orders...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Orders Management</h1>
        <p className="text-muted-foreground">Manage and track all customer orders</p>
      </div>

      {/* Local fallback warning */}
      {usingLocalFallback && (
        <div className="bg-warning/10 border border-warning/30 rounded-lg p-4 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-warning mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-semibold text-warning">Using Local Orders</p>
            <p className="text-sm text-muted-foreground mt-1">
              Database is currently unavailable. Showing orders from local storage.
              New orders placed by customers are sent via email to michaelmwangi2@gmail.com.
            </p>
          </div>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search by order number or payment method..."
                  value={searchTerm}
                  onChange={(e) => handleInputChange('search', e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={(value) => handleInputChange('status', value)}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="shipped">Shipped</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <ExportButton
              data={filteredOrders}
              filename="orders"
              title="Orders Report"
              columns={[
                { key: 'order_number', label: 'Order #' },
                { key: 'status', label: 'Status' },
                { key: 'total_amount', label: 'Total' },
                { key: 'payment_method', label: 'Payment' },
                { key: 'created_at', label: 'Date' },
              ]}
            />
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle>Orders ({filteredOrders.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order #</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">{order.order_number}</TableCell>
                    <TableCell>{format(new Date(order.created_at), 'MMM dd, yyyy')}</TableCell>
                     <TableCell>
                       {order.profiles ? 
                         `${order.profiles.first_name} ${order.profiles.last_name}` : 
                         order.shipping_info?.name || 'Unknown Customer'
                       }
                     </TableCell>
                    <TableCell className="font-semibold">KES {order.total_amount.toLocaleString()}</TableCell>
                    <TableCell>{order.payment_method}</TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(order.status)}>{order.status}</Badge>
                    </TableCell>
                     <TableCell>
                       <div className="flex gap-2">
                         <Button
                           variant="outline"
                           size="sm"
                           onClick={() => {
                             setSelectedOrder(order);
                             setIsOrderDialogOpen(true);
                           }}
                         >
                           <Eye className="h-4 w-4" />
                         </Button>
                         <ReceiptModal
                           order={order}
                           isAdmin
                           trigger={
                             <Button variant="outline" size="sm">
                               <Receipt className="h-4 w-4" />
                             </Button>
                           }
                         />
                         <OrderStatusUpdater 
                           order={order} 
                           onUpdate={fetchAllOrders}
                         />
                       </div>
                     </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          
          {filteredOrders.length === 0 && (
            <div className="text-center py-8">
              <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">No orders found</h3>
              <p className="text-muted-foreground">No orders match your current filters</p>
            </div>
          )}
        </CardContent>
      </Card>

      {OrderDetailsDialog}
    </div>
  );
};

export default OrdersAdmin;