import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Search, Eye, Package, Clock, Truck, CheckCircle, XCircle,
  MessageSquare, Send, ChevronRight, RefreshCw
} from 'lucide-react';
import { useOrdersLifecycle } from '@/hooks/useOrdersLifecycle';
import { format } from 'date-fns';

const statusConfig = {
  pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400', icon: Clock },
  confirmed: { label: 'Confirmed', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400', icon: CheckCircle },
  processing: { label: 'Processing', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400', icon: Package },
  shipped: { label: 'Shipped', color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400', icon: Truck },
  delivered: { label: 'Delivered', color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400', icon: CheckCircle },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400', icon: XCircle },
  refunded: { label: 'Refunded', color: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400', icon: RefreshCw },
};

const OrdersLifecycle = () => {
  const { orders, stats, loading, updateStatus, addNote, refetch } = useOrdersLifecycle();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [newNote, setNewNote] = useState('');

  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const matchesSearch = 
        order.order_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.shipping_info?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.shipping_info?.phone?.includes(searchTerm);
      const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [orders, searchTerm, statusFilter]);

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    await updateStatus(orderId, newStatus);
    if (selectedOrder?.id === orderId) {
      setSelectedOrder({ ...selectedOrder, status: newStatus });
    }
  };

  const handleAddNote = async () => {
    if (!newNote.trim() || !selectedOrder) return;
    await addNote(selectedOrder.id, newNote);
    setNewNote('');
    refetch();
  };

  if (loading) {
    return <div className="p-8 text-center">Loading orders...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Orders Management</h1>
          <p className="text-muted-foreground">Full order lifecycle management</p>
        </div>
        <Button variant="outline" onClick={refetch}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        {Object.entries(statusConfig).slice(0, 6).map(([status, config]) => (
          <Card 
            key={status}
            className={`cursor-pointer transition-shadow hover:shadow-md ${statusFilter === status ? 'ring-2 ring-primary' : ''}`}
            onClick={() => setStatusFilter(statusFilter === status ? 'all' : status)}
          >
            <CardContent className="pt-4 pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">{config.label}</p>
                  <p className="text-2xl font-bold">
                    {orders.filter(o => o.status === status).length}
                  </p>
                </div>
                <config.icon className={`h-5 w-5 ${config.color.includes('text-') ? config.color.split(' ').find(c => c.startsWith('text-')) : 'text-muted-foreground'}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tabs by Status */}
      <Tabs defaultValue="all" value={statusFilter} onValueChange={setStatusFilter}>
        <TabsList className="flex-wrap">
          <TabsTrigger value="all">All ({orders.length})</TabsTrigger>
          <TabsTrigger value="pending" className="text-yellow-600">
            Pending ({orders.filter(o => o.status === 'pending').length})
          </TabsTrigger>
          <TabsTrigger value="processing">
            Processing ({orders.filter(o => o.status === 'processing').length})
          </TabsTrigger>
          <TabsTrigger value="shipped">
            Shipped ({orders.filter(o => o.status === 'shipped').length})
          </TabsTrigger>
          <TabsTrigger value="delivered" className="text-green-600">
            Delivered ({orders.filter(o => o.status === 'delivered').length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={statusFilter} className="space-y-4">
          {/* Search */}
          <Card>
            <CardContent className="pt-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search by order number, customer name, or phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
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
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order #</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.map((order) => {
                    const StatusIcon = statusConfig[order.status as keyof typeof statusConfig]?.icon || Clock;
                    return (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">{order.order_number}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {format(new Date(order.created_at), 'MMM d, HH:mm')}
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{order.shipping_info?.name || 'Unknown'}</p>
                            <p className="text-xs text-muted-foreground">{order.shipping_info?.phone || ''}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          {Array.isArray(order.items) ? order.items.length : 0} items
                        </TableCell>
                        <TableCell className="font-bold">
                          KSh {order.total_amount.toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {order.payment_method}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={statusConfig[order.status as keyof typeof statusConfig]?.color || 'bg-gray-100'}>
                            <StatusIcon className="h-3 w-3 mr-1" />
                            {statusConfig[order.status as keyof typeof statusConfig]?.label || order.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedOrder(order);
                                setIsDetailOpen(true);
                              }}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {order.status === 'pending' && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleStatusUpdate(order.id, 'confirmed')}
                              >
                                Confirm
                              </Button>
                            )}
                            {order.status === 'confirmed' && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleStatusUpdate(order.id, 'processing')}
                              >
                                Process
                              </Button>
                            )}
                            {order.status === 'processing' && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleStatusUpdate(order.id, 'shipped')}
                              >
                                Ship
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>

              {filteredOrders.length === 0 && (
                <div className="text-center py-8">
                  <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium">No orders found</h3>
                  <p className="text-muted-foreground">Orders will appear here as customers place them</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Order Detail Dialog */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Order {selectedOrder?.order_number}</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-6">
              {/* Status Timeline */}
              <div className="flex items-center gap-2 overflow-x-auto py-4">
                {['pending', 'confirmed', 'processing', 'shipped', 'delivered'].map((status, index, arr) => {
                  const isActive = arr.indexOf(selectedOrder.status) >= index;
                  const isCurrent = selectedOrder.status === status;
                  return (
                    <React.Fragment key={status}>
                      <div className={`flex flex-col items-center ${isActive ? '' : 'opacity-40'}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          isCurrent ? 'bg-primary text-primary-foreground' : isActive ? 'bg-green-500 text-white' : 'bg-muted'
                        }`}>
                          {React.createElement(statusConfig[status as keyof typeof statusConfig]?.icon || Clock, { className: 'h-4 w-4' })}
                        </div>
                        <span className="text-xs mt-1 capitalize">{status}</span>
                      </div>
                      {index < arr.length - 1 && (
                        <ChevronRight className={`h-4 w-4 ${isActive ? 'text-green-500' : 'text-muted-foreground'}`} />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>

              {/* Order Info */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="font-semibold">Customer Information</h3>
                  <div className="p-4 bg-muted rounded-lg space-y-2">
                    <p><strong>Name:</strong> {selectedOrder.shipping_info?.name}</p>
                    <p><strong>Phone:</strong> {selectedOrder.shipping_info?.phone}</p>
                    <p><strong>Email:</strong> {selectedOrder.shipping_info?.email}</p>
                    <p><strong>Address:</strong> {selectedOrder.shipping_info?.address}</p>
                    <p><strong>City:</strong> {selectedOrder.shipping_info?.city}, {selectedOrder.shipping_info?.county}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold">Order Summary</h3>
                  <div className="p-4 bg-muted rounded-lg space-y-2">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span>KSh {selectedOrder.subtotal?.toLocaleString() || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Delivery</span>
                      <span>KSh {selectedOrder.delivery_fee?.toLocaleString() || 0}</span>
                    </div>
                    <div className="flex justify-between font-bold text-lg border-t pt-2">
                      <span>Total</span>
                      <span>KSh {selectedOrder.total_amount.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Items */}
              <div>
                <h3 className="font-semibold mb-3">Order Items</h3>
                <div className="space-y-2">
                  {Array.isArray(selectedOrder.items) && selectedOrder.items.map((item: any, index: number) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                      <img 
                        src={item.product?.image || '/placeholder.svg'} 
                        alt={item.product?.name} 
                        className="w-12 h-12 rounded object-cover"
                      />
                      <div className="flex-1">
                        <p className="font-medium">{item.product?.name || 'Unknown Product'}</p>
                        <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                      </div>
                      <p className="font-medium">KSh {((item.product?.price || 0) * item.quantity).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Update Status */}
              <div>
                <h3 className="font-semibold mb-3">Update Status</h3>
                <Select value={selectedOrder.status} onValueChange={(value) => handleStatusUpdate(selectedOrder.id, value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="processing">Processing</SelectItem>
                    <SelectItem value="shipped">Shipped</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                    <SelectItem value="refunded">Refunded</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Internal Notes */}
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  Internal Notes
                </h3>
                <div className="space-y-3">
                  {selectedOrder.order_notes?.map((note: any) => (
                    <div key={note.id} className="p-3 bg-muted rounded-lg">
                      <p className="text-sm">{note.note}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {format(new Date(note.created_at), 'MMM d, HH:mm')}
                      </p>
                    </div>
                  ))}
                  <div className="flex gap-2">
                    <Textarea
                      placeholder="Add a note..."
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      rows={2}
                    />
                    <Button onClick={handleAddNote} disabled={!newNote.trim()}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default OrdersLifecycle;
