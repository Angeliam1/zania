import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Store, Package, DollarSign, BarChart3, Plus, Loader2, Clock, Edit,
  ShoppingCart, TrendingUp, Eye, Wallet, ArrowDownToLine, Smartphone,
  Building, CheckCircle, User, Settings, LayoutDashboard, FileText,
  ChevronRight, UserCheck, Upload, Headphones, CreditCard, LogOut, Menu, X, Truck
} from 'lucide-react';
import Footer from '@/components/Footer';
import { toast } from '@/hooks/use-toast';
import VendorProductForm from '@/components/Vendor/VendorProductForm';
import VendorOnboarding from '@/components/Vendor/VendorOnboarding';
import MarketplaceHeader from '@/components/Marketplace/MarketplaceHeader';
import MarketplaceBottomNav from '@/components/Marketplace/MarketplaceBottomNav';
import EmptyState from '@/components/Marketplace/EmptyState';
import { cn } from '@/lib/utils';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

const sidebarItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'wallet', label: 'Earnings', icon: Wallet },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const VendorDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [vendor, setVendor] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [payouts, setPayouts] = useState<any[]>([]);
  const [productFormOpen, setProductFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawing, setWithdrawing] = useState(false);

  useEffect(() => {
    if (!user) { navigate('/auth'); return; }
    fetchVendor();
  }, [user]);

  // Real-time order subscription
  useEffect(() => {
    if (!vendor || vendor.status !== 'active') return;
    const channel = supabase
      .channel('vendor-orders')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, () => {
        fetchVendorData(vendor.id);
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders' }, () => {
        fetchVendorData(vendor.id);
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [vendor?.id, vendor?.status]);

  const fetchVendor = async () => {
    if (!user) return;
    const { data } = await supabase.from('vendors').select('*').eq('user_id', user.id).maybeSingle();
    setVendor(data);
    if (data?.status === 'active') fetchVendorData(data.id);
    setLoading(false);
  };

  const fetchVendorData = async (vendorId: string) => {
    const [{ data: prods }, { data: pays }] = await Promise.all([
      supabase.from('products').select('*, product_variants(id, name, value, price, stock_quantity, attributes)').eq('vendor_id', vendorId).order('created_at', { ascending: false }),
      supabase.from('vendor_payouts').select('*').eq('vendor_id', vendorId).order('created_at', { ascending: false }),
    ]);
    setProducts(prods || []);
    setPayouts(pays || []);

    // RLS already filters orders to those containing this vendor's products
    const { data: vendorOrders } = await supabase
      .from('orders')
      .select('id, order_number, status, total_amount, items, shipping_info, created_at')
      .order('created_at', { ascending: false })
      .limit(100);

    // Further filter to only show this vendor's items within each order
    const filtered = (vendorOrders || []).map((order: any) => {
      const items = Array.isArray(order.items) ? order.items : [];
      const vendorItems = items.filter((item: any) => item.vendor_id === vendorId);
      return { ...order, items: vendorItems.length > 0 ? vendorItems : items };
    });
    setOrders(filtered);
  };

  const handleWithdraw = async () => {
    const amount = parseFloat(withdrawAmount);
    if (!amount || amount < 100) { toast({ title: 'Minimum KSh 100', variant: 'destructive' }); return; }
    const available = Math.max(0, (vendor.wallet_balance || 0) - (vendor.total_withdrawn || 0));
    if (amount > available) { toast({ title: 'Insufficient balance', variant: 'destructive' }); return; }
    setWithdrawing(true);
    try {
      await supabase.from('vendor_payouts').insert({
        vendor_id: vendor.id, amount, payout_method: vendor.payout_method || 'mpesa',
        payout_details: { phone: vendor.payout_phone || vendor.phone },
        status: 'pending',
      });
      toast({ title: 'Withdrawal requested' });
      setWithdrawAmount('');
      fetchVendorData(vendor.id);
    } catch (err: any) { toast({ title: err.message, variant: 'destructive' }); }
    finally { setWithdrawing(false); }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-accent mx-auto" />
          <p className="text-sm text-muted-foreground mt-3">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!vendor) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <MarketplaceHeader />
        <div className="flex-1 py-6 md:py-10 container mx-auto px-4">
          <VendorOnboarding onComplete={fetchVendor} />
        </div>
        <Footer />
      </div>
    );
  }

  if (vendor.status !== 'active') {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <MarketplaceHeader />
        <div className="flex-1 flex items-center justify-center py-16">
          <div className="text-center max-w-sm px-4">
            <div className={`w-16 h-16 ${vendor.status === 'rejected' ? 'bg-destructive/10' : 'bg-warning/10'} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
              <Clock className={`w-8 h-8 ${vendor.status === 'rejected' ? 'text-destructive' : 'text-warning'}`} />
            </div>
            <h2 className="text-xl font-black text-foreground mb-2">
              {vendor.status === 'rejected' ? 'Application Not Approved' : 'Application Under Review'}
            </h2>
            <p className="text-sm text-muted-foreground">
              {vendor.status === 'rejected' ? 'Please contact support.' : `"${vendor.store_name}" is being reviewed. You'll be notified within 24-48 hours.`}
            </p>
            <Button variant="outline" className="mt-6" onClick={() => navigate('/')}>Back to Home</Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Active vendor — compute stats
  const commissionRate = vendor.commission_rate || 10;
  const totalSales = vendor.total_sales || 0;
  const walletBalance = vendor.wallet_balance || (totalSales * (1 - commissionRate / 100));
  const totalWithdrawn = vendor.total_withdrawn || 0;
  const availableBalance = Math.max(0, walletBalance - totalWithdrawn);
  const pendingOrders = orders.filter(o => o.status === 'pending').length;
  const completedOrders = orders.filter(o => o.status === 'delivered').length;

  const salesChartData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const dayOrders = orders.filter(o => new Date(o.created_at).toDateString() === d.toDateString());
    return { day: d.toLocaleDateString('en', { weekday: 'short' }), sales: dayOrders.reduce((s, o) => s + Number(o.total_amount || 0), 0) };
  });

  const topProducts = [...products].sort((a, b) => (b.stock_quantity || 0) - (a.stock_quantity || 0)).slice(0, 5);

  const workflowSteps = [
    { title: 'Signup & Setup', items: ['Register Account', 'Complete Profile', 'KYC Verification'], color: 'from-info/20 to-info/5', borderColor: 'border-info/30', icon: UserCheck, iconColor: 'text-info' },
    { title: 'Product Management', items: ['Upload Products', 'Manage Inventory'], color: 'from-accent/20 to-accent/5', borderColor: 'border-accent/30', icon: Upload, iconColor: 'text-accent' },
    { title: 'Order Processing', items: ['Receive Orders', 'Update Status', 'Complete Delivery'], color: 'from-success/20 to-success/5', borderColor: 'border-success/30', icon: ShoppingCart, iconColor: 'text-success' },
    { title: 'Payout & Support', items: ['Withdraw Earnings', 'Track Payments', 'Get Help'], color: 'from-purple-500/20 to-purple-500/5', borderColor: 'border-purple-500/30', icon: Headphones, iconColor: 'text-purple-400' },
  ];

  const Sidebar = () => (
    <div className="flex flex-col h-full bg-card border-r border-border">
      <div className="p-5 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent to-orange-600 flex items-center justify-center font-bold text-accent-foreground text-lg">Z</div>
          <div>
            <p className="font-bold text-sm text-foreground">ZANIA Vendor</p>
            <p className="text-[10px] text-muted-foreground">{vendor.store_name}</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {sidebarItems.map(item => (
          <button
            key={item.id}
            onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}
            className={cn(
              'w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all',
              activeTab === item.id ? 'bg-accent text-accent-foreground shadow-lg shadow-accent/20' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            <item.icon className="w-4 h-4" />
            {item.label}
          </button>
        ))}
      </nav>
      <div className="p-3 border-t border-border">
        <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all">
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex flex-col w-60 fixed left-0 top-0 bottom-0 z-40">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-64"><Sidebar /></div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 lg:ml-60 min-h-screen flex flex-col">
        {/* Top header */}
        <header className="sticky top-0 z-30 bg-card/90 backdrop-blur-xl border-b border-border px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button className="lg:hidden" onClick={() => setSidebarOpen(true)}>
              <Menu className="w-5 h-5 text-muted-foreground" />
            </button>
            <h1 className="font-bold text-base text-foreground">
              {sidebarItems.find(s => s.id === activeTab)?.label || 'Dashboard'}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Badge className="bg-success/20 text-success border-0 text-[10px]">
              {vendor.is_verified ? '✓ Verified' : 'Active'}
            </Badge>
            <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
              <User className="w-4 h-4 text-accent" />
            </div>
          </div>
        </header>

        {/* Content area */}
        <main className="flex-1 p-4 md:p-6 overflow-x-hidden">
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "Today's Sales", value: `KSh ${totalSales.toLocaleString()}`, icon: DollarSign, gradient: 'from-accent/20 to-accent/5', iconColor: 'text-accent', borderColor: 'border-accent/30' },
                  { label: 'Pending Orders', value: pendingOrders, icon: Clock, gradient: 'from-warning/20 to-warning/5', iconColor: 'text-warning', borderColor: 'border-warning/30' },
                  { label: 'Completed', value: completedOrders, icon: CheckCircle, gradient: 'from-success/20 to-success/5', iconColor: 'text-success', borderColor: 'border-success/30' },
                  { label: 'Total Revenue', value: `KSh ${walletBalance.toLocaleString()}`, icon: TrendingUp, gradient: 'from-info/20 to-info/5', iconColor: 'text-info', borderColor: 'border-info/30' },
                ].map(({ label, value, icon: Icon, gradient, iconColor, borderColor }) => (
                  <Card key={label} className={cn('bg-gradient-to-br border', gradient, borderColor)}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-background/50">
                          <Icon className={cn('w-5 h-5', iconColor)} />
                        </div>
                      </div>
                      <p className="text-xl md:text-2xl font-black text-foreground">{value}</p>
                      <p className="text-xs text-muted-foreground mt-1">{label}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Charts row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Card className="border-border">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-bold text-foreground">Sales Overview</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={salesChartData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                        <XAxis dataKey="day" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                        <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                        <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, color: 'hsl(var(--foreground))' }} />
                        <Line type="monotone" dataKey="sales" stroke="hsl(var(--accent))" strokeWidth={2} dot={{ fill: 'hsl(var(--accent))', r: 4 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card className="border-border">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-bold text-foreground">Top Products</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={topProducts.map(p => ({ name: p.name?.slice(0, 12), stock: p.stock_quantity || 0 }))}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                        <XAxis dataKey="name" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
                        <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                        <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, color: 'hsl(var(--foreground))' }} />
                        <Bar dataKey="stock" fill="hsl(var(--info))" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              {/* Actions + Orders + Workflow */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2 space-y-4">
                  <div className="flex gap-3">
                    <Button onClick={() => { setEditingProduct(null); setProductFormOpen(true); }} className="bg-accent hover:bg-accent/90 text-accent-foreground rounded-xl gap-2 flex-1">
                      <Plus className="w-4 h-4" /> Add Product
                    </Button>
                    <Button onClick={() => setActiveTab('wallet')} variant="outline" className="rounded-xl gap-2 flex-1">
                      <ArrowDownToLine className="w-4 h-4" /> Request Payout
                    </Button>
                  </div>

                  <Card className="border-border">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-bold text-foreground">Recent Orders</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {orders.length === 0 ? (
                        <EmptyState variant="empty" title="No orders yet" message="Orders will appear here when customers purchase your products." />
                      ) : (
                        <div className="space-y-2">
                          {orders.slice(0, 5).map(o => (
                            <div key={o.id} className="flex items-center justify-between bg-muted/50 rounded-xl p-3">
                              <div>
                                <p className="text-sm font-medium text-foreground">{o.order_number}</p>
                                <p className="text-[10px] text-muted-foreground">KSh {Number(o.total_amount || 0).toLocaleString()}</p>
                              </div>
                              <Badge className={cn('text-[10px] border-0',
                                o.status === 'delivered' ? 'bg-success/20 text-success' :
                                o.status === 'shipped' ? 'bg-info/20 text-info' :
                                o.status === 'pending' ? 'bg-warning/20 text-warning' :
                                'bg-muted text-muted-foreground'
                              )}>{o.status}</Badge>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <Card className="border-border">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-bold text-foreground">Earnings & Payout</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { label: 'Monthly Earnings', value: `KSh ${walletBalance.toLocaleString()}` },
                          { label: 'Commission Fee', value: `${commissionRate}%` },
                          { label: 'Available', value: `KSh ${availableBalance.toLocaleString()}` },
                        ].map(s => (
                          <div key={s.label} className="bg-muted/50 rounded-xl p-3 text-center">
                            <p className="text-[10px] text-muted-foreground">{s.label}</p>
                            <p className="text-sm font-bold text-foreground mt-1">{s.value}</p>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Workflow panel */}
                <Card className="border-border">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-bold text-foreground">Vendor Workflow</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {workflowSteps.map((step) => (
                      <div key={step.title} className={cn('rounded-xl p-3 bg-gradient-to-r border', step.color, step.borderColor)}>
                        <div className="flex items-center gap-2 mb-2">
                          <step.icon className={cn('w-4 h-4', step.iconColor)} />
                          <p className="text-xs font-bold text-foreground">{step.title}</p>
                        </div>
                        <div className="space-y-1">
                          {step.items.map(item => (
                            <div key={item} className="flex items-center gap-2 text-[11px] text-muted-foreground">
                              <ChevronRight className="w-3 h-3" />
                              {item}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-foreground">My Products ({products.length})</h3>
                <Button size="sm" onClick={() => { setEditingProduct(null); setProductFormOpen(true); }} className="rounded-xl bg-accent hover:bg-accent/90 text-accent-foreground">
                  <Plus className="w-4 h-4 mr-1" /> Add Product
                </Button>
              </div>
              {products.length === 0 ? (
                <Card className="border-border">
                  <CardContent className="py-2">
                    <EmptyState
                      variant="empty"
                      title="No products yet"
                      message="Start selling by adding your first product."
                      actionLabel="Add Product"
                      onAction={() => { setEditingProduct(null); setProductFormOpen(true); }}
                    />
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-2">
                  {products.map(p => {
                    const variants = p.product_variants || [];
                    return (
                      <Card key={p.id} className="border-border">
                        <CardContent className="p-3 flex gap-3 items-center">
                          <div className="w-14 h-14 bg-muted rounded-lg overflow-hidden flex items-center justify-center shrink-0">
                            {p.image_url ? <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" /> : <Package className="w-5 h-5 text-muted-foreground" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground line-clamp-1">{p.name}</p>
                            <p className="text-xs text-muted-foreground">KSh {p.price.toLocaleString()} · Stock: {p.stock_quantity ?? 0}</p>
                            {variants.length > 0 && <Badge className="text-[9px] bg-accent/20 text-accent border-0 mt-1">{variants.length} variants</Badge>}
                          </div>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={() => { setEditingProduct(p); setProductFormOpen(true); }}>
                            <Edit className="w-4 h-4" />
                          </Button>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-4">
              <h3 className="font-bold text-sm text-foreground">Orders ({orders.length})</h3>
              {orders.length === 0 ? (
                <Card className="border-border">
                  <CardContent className="py-2">
                    <EmptyState variant="empty" title="No orders yet" message="Orders from customers will appear here." />
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {orders.map(o => {
                    const vendorItems = (Array.isArray(o.items) ? o.items : []).filter(
                      (item: any) => products.some(p => p.id === (item.product_id || item.productId))
                    );
                    return (
                      <Card key={o.id} className="border-border">
                        <CardContent className="p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-bold text-foreground">{o.order_number}</p>
                              <p className="text-[10px] text-muted-foreground">{new Date(o.created_at).toLocaleDateString()}</p>
                            </div>
                            <Badge className={cn('text-[10px] border-0',
                              o.status === 'delivered' ? 'bg-success/20 text-success' :
                              o.status === 'shipped' ? 'bg-info/20 text-info' :
                              o.status === 'processing' ? 'bg-purple-500/20 text-purple-400' :
                              o.status === 'confirmed' ? 'bg-info/20 text-info' :
                              o.status === 'pending' ? 'bg-warning/20 text-warning' :
                              o.status === 'cancelled' ? 'bg-destructive/20 text-destructive' :
                              'bg-muted text-muted-foreground'
                            )}>{o.status}</Badge>
                          </div>

                          {/* Vendor's items in this order */}
                          <div className="space-y-1">
                            {vendorItems.map((item: any, idx: number) => (
                              <div key={idx} className="flex justify-between text-xs bg-muted/30 rounded-lg p-2">
                                <span className="text-foreground">{item.name || 'Product'} × {item.quantity || 1}</span>
                                <span className="font-medium text-foreground">KSh {((item.price || 0) * (item.quantity || 1)).toLocaleString()}</span>
                              </div>
                            ))}
                          </div>

                          <p className="text-xs text-muted-foreground">
                            Your items total: KSh {vendorItems.reduce((s: number, i: any) => s + (i.price || 0) * (i.quantity || 1), 0).toLocaleString()}
                          </p>

                          {/* Status action buttons */}
                          <div className="flex flex-wrap gap-2">
                            {o.status === 'pending' && (
                              <Button size="sm" className="rounded-lg text-xs bg-info hover:bg-info/90 text-info-foreground" onClick={async () => {
                                await supabase.from('orders').update({ status: 'confirmed' }).eq('id', o.id);
                                toast({ title: 'Order confirmed' });
                                fetchVendorData(vendor.id);
                              }}>
                                <CheckCircle className="w-3 h-3 mr-1" /> Confirm
                              </Button>
                            )}
                            {o.status === 'confirmed' && (
                              <Button size="sm" className="rounded-lg text-xs bg-purple-600 hover:bg-purple-700 text-white" onClick={async () => {
                                await supabase.from('orders').update({ status: 'processing' }).eq('id', o.id);
                                toast({ title: 'Order set to processing' });
                                fetchVendorData(vendor.id);
                              }}>
                                <Package className="w-3 h-3 mr-1" /> Processing
                              </Button>
                            )}
                            {o.status === 'processing' && (
                              <Button size="sm" className="rounded-lg text-xs bg-accent hover:bg-accent/90 text-accent-foreground" onClick={async () => {
                                await supabase.from('orders').update({ status: 'shipped' }).eq('id', o.id);
                                toast({ title: 'Order marked as shipped' });
                                fetchVendorData(vendor.id);
                              }}>
                                <Truck className="w-3 h-3 mr-1" /> Ship
                              </Button>
                            )}
                            {o.status === 'shipped' && (
                              <Button size="sm" className="rounded-lg text-xs bg-success hover:bg-success/90 text-success-foreground" onClick={async () => {
                                await supabase.from('orders').update({ status: 'delivered' }).eq('id', o.id);
                                toast({ title: 'Order marked as delivered' });
                                fetchVendorData(vendor.id);
                              }}>
                                <CheckCircle className="w-3 h-3 mr-1" /> Delivered
                              </Button>
                            )}
                            <Button size="sm" variant="outline" className="rounded-lg text-xs" onClick={() => {
                              const items = vendorItems.map((i: any) => `${i.name} x${i.quantity}`).join(', ');
                              window.open(`https://wa.me/${o.shipping_info?.phone || ''}?text=${encodeURIComponent(`Order ${o.order_number}: ${items}`)}`, '_blank');
                            }}>
                              Contact Customer
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'wallet' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Card className="bg-gradient-to-br from-success/20 to-success/5 border-success/30">
                  <CardContent className="p-4 text-center">
                    <Wallet className="w-6 h-6 mx-auto mb-2 text-success" />
                    <p className="text-[10px] text-muted-foreground">Available Balance</p>
                    <p className="text-2xl font-black text-success">KSh {availableBalance.toLocaleString()}</p>
                  </CardContent>
                </Card>
                <Card className="border-border">
                  <CardContent className="p-4 text-center">
                    <p className="text-[10px] text-muted-foreground">Total Earned</p>
                    <p className="text-lg font-bold text-foreground">KSh {walletBalance.toLocaleString()}</p>
                    <p className="text-[9px] text-muted-foreground">After {commissionRate}% commission</p>
                  </CardContent>
                </Card>
                <Card className="border-border">
                  <CardContent className="p-4 text-center">
                    <p className="text-[10px] text-muted-foreground">Total Withdrawn</p>
                    <p className="text-lg font-bold text-foreground">KSh {totalWithdrawn.toLocaleString()}</p>
                  </CardContent>
                </Card>
              </div>

              <Card className="border-border">
                <CardContent className="p-4 space-y-3">
                  <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                    <ArrowDownToLine className="w-4 h-4" /> Request Withdrawal
                  </h4>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 rounded-xl p-3">
                    {vendor.payout_method === 'bank'
                      ? <><Building className="w-4 h-4" /> Bank Transfer</>
                      : <><Smartphone className="w-4 h-4" /> M-Pesa to {vendor.payout_phone || vendor.phone}</>
                    }
                  </div>
                  <div className="flex gap-2">
                    <Input type="number" placeholder="Amount (min KSh 100)" value={withdrawAmount} onChange={(e) => setWithdrawAmount(e.target.value)} className="flex-1" />
                    <Button onClick={handleWithdraw} disabled={withdrawing} className="rounded-xl bg-success hover:bg-success/90 text-success-foreground">
                      {withdrawing ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Withdraw'}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-bold text-foreground">Payout History</CardTitle>
                </CardHeader>
                <CardContent>
                  {payouts.length === 0 ? (
                    <EmptyState variant="empty" title="No payouts yet" message="Your payout history will appear here after your first withdrawal." />
                  ) : (
                    <div className="space-y-2">
                      {payouts.map((p: any) => (
                        <div key={p.id} className="flex items-center justify-between bg-muted/50 rounded-xl p-3">
                          <div>
                            <p className="text-sm font-medium text-foreground">KSh {Number(p.amount).toLocaleString()}</p>
                            <p className="text-[10px] text-muted-foreground">{new Date(p.created_at).toLocaleDateString()}</p>
                          </div>
                          <Badge className={cn('text-[10px] border-0',
                            p.status === 'completed' ? 'bg-success/20 text-success' :
                            p.status === 'failed' ? 'bg-destructive/20 text-destructive' :
                            'bg-warning/20 text-warning'
                          )}>{p.status}</Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'settings' && (
            <Card className="border-border">
              <CardContent className="p-4 space-y-3">
                <h3 className="font-bold text-sm text-foreground">Store Settings</h3>
                <div className="grid gap-3">
                  {[
                    { label: 'Store Name', value: vendor.store_name },
                    { label: 'Email', value: vendor.email || '' },
                    { label: 'Phone', value: vendor.phone || '' },
                    { label: 'Payout Method', value: vendor.payout_method === 'bank' ? 'Bank Transfer' : 'M-Pesa' },
                    { label: 'Commission Rate', value: `${commissionRate}%` },
                  ].map(f => (
                    <div key={f.label}>
                      <label className="text-xs font-semibold text-muted-foreground">{f.label}</label>
                      <Input value={f.value} disabled className="mt-1" />
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">Contact admin to update store settings.</p>
              </CardContent>
            </Card>
          )}
        </main>
      </div>

      <VendorProductForm
        open={productFormOpen}
        onOpenChange={setProductFormOpen}
        vendorId={vendor.id}
        product={editingProduct}
        onSaved={() => fetchVendorData(vendor.id)}
      />
    </div>
  );
};

export default VendorDashboard;
