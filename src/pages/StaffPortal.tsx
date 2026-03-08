import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/hooks/use-toast';
import { Package, ShoppingCart, BarChart3, LogOut, AlertTriangle, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';
import { sendOrderStatusEmail } from '@/hooks/useOrderEmailNotifications';

interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: string;
  permissions: Record<string, boolean> | null;
}

const StaffPortal = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [staff, setStaff] = useState<StaffMember | null>(null);
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [stats, setStats] = useState({ pendingOrders: 0, lowStock: 0, todayRevenue: 0 });
  const [updatingOrder, setUpdatingOrder] = useState<string | null>(null);

  useEffect(() => {
    if (!user) { navigate('/auth'); return; }
    loadStaffData();
  }, [user]);

  const loadStaffData = async () => {
    try {
      // Check if user is staff
      const { data: staffData, error } = await supabase
        .from('staff')
        .select('*')
        .eq('user_id', user!.id)
        .eq('is_active', true)
        .single();

      if (error || !staffData) {
        toast({ title: 'Access denied', description: 'You are not registered as staff.', variant: 'destructive' });
        navigate('/');
        return;
      }

      const permissions = typeof staffData.permissions === 'object' && staffData.permissions !== null
        ? staffData.permissions as Record<string, boolean>
        : {};
      setStaff({ ...staffData, permissions });

      // Load data based on permissions
      await Promise.all([
        loadOrders(permissions),
        loadProducts(permissions),
        loadStats(),
      ]);
    } catch (err) {
      console.error('Staff portal error:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadOrders = async (permissions: Record<string, boolean>) => {
    if (!permissions['orders.view'] && !permissions['orders.process']) return;
    const { data } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    setOrders(data || []);
  };

  const loadProducts = async (permissions: Record<string, boolean>) => {
    if (!permissions['inventory.view'] && !permissions['inventory.adjust']) return;
    const { data } = await supabase
      .from('products')
      .select('id, name, price, stock_quantity, min_stock_level, is_active')
      .eq('is_active', true)
      .order('stock_quantity', { ascending: true })
      .limit(100);
    setProducts(data || []);
  };

  const loadStats = async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [pendingRes, lowStockRes, todayRes] = await Promise.all([
      supabase.from('orders').select('id', { count: 'exact' }).eq('status', 'pending'),
      supabase.from('products').select('id', { count: 'exact' }).lt('stock_quantity', 5).eq('is_active', true),
      supabase.from('orders').select('total_amount').gte('created_at', today.toISOString()),
    ]);
    setStats({
      pendingOrders: pendingRes.count || 0,
      lowStock: lowStockRes.count || 0,
      todayRevenue: todayRes.data?.reduce((s, o) => s + Number(o.total_amount), 0) || 0,
    });
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    if (!staff?.permissions?.['orders.process']) {
      toast({ title: 'Permission denied', variant: 'destructive' });
      return;
    }
    setUpdatingOrder(orderId);
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId);
      if (error) throw error;

      // Send email notification (non-blocking)
      const order = orders.find(o => o.id === orderId);
      if (order) {
        const shipping = order.shipping_info as any;
        sendOrderStatusEmail({
          customerEmail: shipping?.email || '',
          customerName: shipping?.name || 'Customer',
          orderNumber: order.order_number,
          orderStatus: newStatus,
          orderItems: (order.items as any[]).map((i: any) => ({ name: i.name, quantity: i.quantity, price: i.price })),
          totalAmount: order.total_amount,
          shippingAddress: shipping?.address || 'N/A',
        }).catch(() => {});
      }

      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      toast({ title: 'Order updated', description: `Status changed to ${newStatus}` });
    } catch (err) {
      toast({ title: 'Update failed', variant: 'destructive' });
    } finally {
      setUpdatingOrder(null);
    }
  };

  const hasPermission = (perm: string) => staff?.permissions?.[perm] === true;

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <Skeleton className="h-10 w-48" />
          <div className="grid grid-cols-3 gap-4">
            <Skeleton className="h-28" /><Skeleton className="h-28" /><Skeleton className="h-28" />
          </div>
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (!staff) return null;

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    processing: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    shipped: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
    delivered: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    cancelled: 'bg-destructive/10 text-destructive',
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">Staff Portal</h1>
            <p className="text-sm text-muted-foreground">Welcome, {staff.name} · <Badge variant="secondary">{staff.role}</Badge></p>
          </div>
          <Button variant="outline" size="sm" onClick={() => navigate('/')}>
            <LogOut className="w-4 h-4 mr-1" /> Exit
          </Button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card>
            <CardContent className="flex items-center gap-4 p-4">
              <div className="h-10 w-10 rounded-xl bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center">
                <ShoppingCart className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.pendingOrders}</p>
                <p className="text-xs text-muted-foreground">Pending Orders</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-4 p-4">
              <div className="h-10 w-10 rounded-xl bg-destructive/10 flex items-center justify-center">
                <AlertTriangle className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.lowStock}</p>
                <p className="text-xs text-muted-foreground">Low Stock Items</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-4 p-4">
              <div className="h-10 w-10 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">KSh {stats.todayRevenue.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Today's Revenue</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Tabs */}
        <Tabs defaultValue="orders">
          <TabsList>
            {(hasPermission('orders.view') || hasPermission('orders.process')) && (
              <TabsTrigger value="orders" className="gap-1.5"><ShoppingCart className="w-4 h-4" /> Orders</TabsTrigger>
            )}
            {(hasPermission('inventory.view') || hasPermission('inventory.adjust')) && (
              <TabsTrigger value="inventory" className="gap-1.5"><Package className="w-4 h-4" /> Inventory</TabsTrigger>
            )}
          </TabsList>

          {/* Orders Tab */}
          <TabsContent value="orders">
            <Card>
              <CardHeader><CardTitle>Recent Orders</CardTitle></CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order #</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      {hasPermission('orders.process') && <TableHead>Action</TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map(order => (
                      <TableRow key={order.id}>
                        <TableCell className="font-mono text-sm">{order.order_number}</TableCell>
                        <TableCell className="text-sm">{format(new Date(order.created_at), 'MMM dd, HH:mm')}</TableCell>
                        <TableCell className="font-medium">KSh {Number(order.total_amount).toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge className={statusColors[order.status] || ''}>{order.status}</Badge>
                        </TableCell>
                        {hasPermission('orders.process') && (
                          <TableCell>
                            <Select
                              value={order.status}
                              onValueChange={(val) => updateOrderStatus(order.id, val)}
                              disabled={updatingOrder === order.id}
                            >
                              <SelectTrigger className="w-[140px] h-8 text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map(s => (
                                  <SelectItem key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                    {orders.length === 0 && (
                      <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">No orders found</TableCell></TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Inventory Tab */}
          <TabsContent value="inventory">
            <Card>
              <CardHeader><CardTitle>Inventory Overview</CardTitle></CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.map(product => {
                      const isLow = product.stock_quantity <= (product.min_stock_level || 5);
                      const isOut = product.stock_quantity === 0;
                      return (
                        <TableRow key={product.id}>
                          <TableCell className="font-medium">{product.name}</TableCell>
                          <TableCell>KSh {Number(product.price).toLocaleString()}</TableCell>
                          <TableCell className="font-mono">{product.stock_quantity}</TableCell>
                          <TableCell>
                            {isOut ? (
                              <Badge variant="destructive">Out of Stock</Badge>
                            ) : isLow ? (
                              <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">Low Stock</Badge>
                            ) : (
                              <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">In Stock</Badge>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                    {products.length === 0 && (
                      <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground py-8">No inventory data</TableCell></TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default StaffPortal;
