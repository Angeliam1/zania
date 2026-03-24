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
  ChevronRight, UserCheck, Upload, Headphones, CreditCard, LogOut, Menu, X
} from 'lucide-react';
import Footer from '@/components/Footer';
import { toast } from '@/hooks/use-toast';
import VendorProductForm from '@/components/Vendor/VendorProductForm';
import VendorOnboarding from '@/components/Vendor/VendorOnboarding';
import MarketplaceHeader from '@/components/Marketplace/MarketplaceHeader';
import MarketplaceBottomNav from '@/components/Marketplace/MarketplaceBottomNav';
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

    const productIds = (prods || []).map((p: any) => p.id);
    if (productIds.length > 0) {
      const { data: allOrders } = await supabase
        .from('orders').select('id, order_number, status, total_amount, items, created_at')
        .order('created_at', { ascending: false }).limit(50);
      const vendorOrders = (allOrders || []).filter((order: any) => {
        const items = Array.isArray(order.items) ? order.items : [];
        return items.some((item: any) => productIds.includes(item.productId || item.product_id));
      });
      setOrders(vendorOrders);
    }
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
      <div className="min-h-screen flex items-center justify-center bg-[#0B0F1A]">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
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
            <div className={`w-16 h-16 ${vendor.status === 'rejected' ? 'bg-destructive/10' : 'bg-amber-500/10'} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
              <Clock className={`w-8 h-8 ${vendor.status === 'rejected' ? 'text-destructive' : 'text-amber-600'}`} />
            </div>
            <h2 className="text-xl font-black mb-2">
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
  const totalVariants = products.reduce((sum, p) => sum + (p.product_variants?.length || 0), 0);

  // Mock chart data (derived from orders)
  const salesChartData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const dayOrders = orders.filter(o => new Date(o.created_at).toDateString() === d.toDateString());
    return { day: d.toLocaleDateString('en', { weekday: 'short' }), sales: dayOrders.reduce((s, o) => s + Number(o.total_amount || 0), 0) };
  });

  const topProducts = [...products].sort((a, b) => (b.stock_quantity || 0) - (a.stock_quantity || 0)).slice(0, 5);

  // Workflow steps
  const workflowSteps = [
    { title: 'Signup & Setup', items: ['Register Account', 'Complete Profile', 'KYC Verification'], color: 'from-blue-500 to-blue-600', icon: UserCheck },
    { title: 'Product Management', items: ['Upload Products', 'Manage Inventory'], color: 'from-accent to-orange-600', icon: Upload },
    { title: 'Order Processing', items: ['Receive Orders', 'Update Status', 'Complete Delivery'], color: 'from-emerald-500 to-emerald-600', icon: ShoppingCart },
    { title: 'Payout & Support', items: ['Withdraw Earnings', 'Track Payments', 'Get Help'], color: 'from-purple-500 to-purple-600', icon: Headphones },
  ];

  const Sidebar = () => (
    <div className="flex flex-col h-full bg-[#0d1117] text-white">
      <div className="p-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent to-orange-600 flex items-center justify-center font-bold text-white text-lg">Z</div>
          <div>
            <p className="font-bold text-sm">ZANIA Vendor</p>
            <p className="text-[10px] text-gray-400">{vendor.store_name}</p>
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
              activeTab === item.id ? 'bg-accent text-white shadow-lg shadow-accent/30' : 'text-gray-400 hover:bg-white/5 hover:text-white'
            )}
          >
            <item.icon className="w-4 h-4" />
            {item.label}
          </button>
        ))}
      </nav>
      <div className="p-3 border-t border-white/10">
        <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all">
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#0B0F1A] text-white">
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
        <header className="sticky top-0 z-30 bg-[#0d1117]/90 backdrop-blur-xl border-b border-white/10 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button className="lg:hidden" onClick={() => setSidebarOpen(true)}>
              <Menu className="w-5 h-5 text-gray-400" />
            </button>
            <h1 className="font-bold text-base">
              {sidebarItems.find(s => s.id === activeTab)?.label || 'Dashboard'}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Badge className="bg-emerald-500/20 text-emerald-400 border-0 text-[10px]">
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
                  { label: "Today's Sales", value: `KSh ${totalSales.toLocaleString()}`, icon: DollarSign, gradient: 'from-accent/20 to-orange-500/10', iconColor: 'text-accent', borderColor: 'border-accent/30' },
                  { label: 'Pending Orders', value: pendingOrders, icon: Clock, gradient: 'from-amber-500/20 to-yellow-500/10', iconColor: 'text-amber-400', borderColor: 'border-amber-500/30' },
                  { label: 'Completed', value: completedOrders, icon: CheckCircle, gradient: 'from-emerald-500/20 to-green-500/10', iconColor: 'text-emerald-400', borderColor: 'border-emerald-500/30' },
                  { label: 'Total Revenue', value: `KSh ${walletBalance.toLocaleString()}`, icon: TrendingUp, gradient: 'from-blue-500/20 to-cyan-500/10', iconColor: 'text-blue-400', borderColor: 'border-blue-500/30' },
                ].map(({ label, value, icon: Icon, gradient, iconColor, borderColor }) => (
                  <Card key={label} className={cn('bg-gradient-to-br border', gradient, borderColor, 'bg-[#111827]')}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center bg-white/5')}>
                          <Icon className={cn('w-5 h-5', iconColor)} />
                        </div>
                      </div>
                      <p className="text-xl md:text-2xl font-black text-white">{value}</p>
                      <p className="text-xs text-gray-400 mt-1">{label}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Charts row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Card className="bg-[#111827] border-white/10">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-bold text-white">Sales Overview</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={salesChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                        <XAxis dataKey="day" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                        <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} />
                        <Tooltip contentStyle={{ background: '#1f2937', border: 'none', borderRadius: 8, color: '#fff' }} />
                        <Line type="monotone" dataKey="sales" stroke="#FF6A00" strokeWidth={2} dot={{ fill: '#FF6A00', r: 4 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card className="bg-[#111827] border-white/10">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-bold text-white">Top Products</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={topProducts.map(p => ({ name: p.name?.slice(0, 12), stock: p.stock_quantity || 0 }))}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                        <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 10 }} />
                        <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} />
                        <Tooltip contentStyle={{ background: '#1f2937', border: 'none', borderRadius: 8, color: '#fff' }} />
                        <Bar dataKey="stock" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              {/* Actions + Orders + Workflow */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Quick actions + recent orders */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="flex gap-3">
                    <Button onClick={() => { setEditingProduct(null); setProductFormOpen(true); }} className="bg-accent hover:bg-accent/90 text-white rounded-xl gap-2 flex-1">
                      <Plus className="w-4 h-4" /> Add Product
                    </Button>
                    <Button onClick={() => setActiveTab('wallet')} variant="outline" className="rounded-xl gap-2 flex-1 border-white/10 text-white hover:bg-white/5">
                      <ArrowDownToLine className="w-4 h-4" /> Request Payout
                    </Button>
                  </div>

                  <Card className="bg-[#111827] border-white/10">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-bold text-white">Recent Orders</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {orders.length === 0 ? (
                        <p className="text-sm text-gray-500 text-center py-6">No orders yet</p>
                      ) : (
                        <div className="space-y-2">
                          {orders.slice(0, 5).map(o => (
                            <div key={o.id} className="flex items-center justify-between bg-white/5 rounded-xl p-3">
                              <div>
                                <p className="text-sm font-medium text-white">{o.order_number}</p>
                                <p className="text-[10px] text-gray-400">KSh {Number(o.total_amount || 0).toLocaleString()}</p>
                              </div>
                              <Badge className={cn('text-[10px] border-0',
                                o.status === 'delivered' ? 'bg-emerald-500/20 text-emerald-400' :
                                o.status === 'shipped' ? 'bg-blue-500/20 text-blue-400' :
                                o.status === 'pending' ? 'bg-amber-500/20 text-amber-400' :
                                'bg-gray-500/20 text-gray-400'
                              )}>{o.status}</Badge>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Earnings snapshot */}
                  <Card className="bg-[#111827] border-white/10">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-bold text-white">Earnings & Payout</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { label: 'Monthly Earnings', value: `KSh ${walletBalance.toLocaleString()}` },
                          { label: 'Commission Fee', value: `${commissionRate}%` },
                          { label: 'Available', value: `KSh ${availableBalance.toLocaleString()}` },
                        ].map(s => (
                          <div key={s.label} className="bg-white/5 rounded-xl p-3 text-center">
                            <p className="text-[10px] text-gray-400">{s.label}</p>
                            <p className="text-sm font-bold text-white mt-1">{s.value}</p>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Workflow panel */}
                <Card className="bg-[#111827] border-white/10">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-bold text-white">Vendor Workflow</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {workflowSteps.map((step) => (
                      <div key={step.title} className={cn('rounded-xl p-3 bg-gradient-to-r', step.color, 'bg-opacity-10')}>
                        <div className="flex items-center gap-2 mb-2">
                          <step.icon className="w-4 h-4 text-white" />
                          <p className="text-xs font-bold text-white">{step.title}</p>
                        </div>
                        <div className="space-y-1">
                          {step.items.map(item => (
                            <div key={item} className="flex items-center gap-2 text-[11px] text-white/80">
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
                <h3 className="font-bold text-sm text-white">My Products ({products.length})</h3>
                <Button size="sm" onClick={() => { setEditingProduct(null); setProductFormOpen(true); }} className="rounded-xl bg-accent hover:bg-accent/90">
                  <Plus className="w-4 h-4 mr-1" /> Add Product
                </Button>
              </div>
              {products.length === 0 ? (
                <Card className="bg-[#111827] border-white/10"><CardContent className="text-center py-8">
                  <Package className="w-10 h-10 mx-auto mb-2 text-gray-600" />
                  <p className="text-sm text-gray-400">No products yet</p>
                  <Button variant="outline" className="mt-3 border-white/10 text-white" onClick={() => { setEditingProduct(null); setProductFormOpen(true); }}>
                    <Plus className="w-4 h-4 mr-1" /> Add Your First Product
                  </Button>
                </CardContent></Card>
              ) : (
                <div className="space-y-2">
                  {products.map(p => {
                    const variants = p.product_variants || [];
                    return (
                      <Card key={p.id} className="bg-[#111827] border-white/10">
                        <CardContent className="p-3 flex gap-3 items-center">
                          <div className="w-14 h-14 bg-white/5 rounded-lg overflow-hidden flex items-center justify-center shrink-0">
                            {p.image_url ? <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" /> : <Package className="w-5 h-5 text-gray-600" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white line-clamp-1">{p.name}</p>
                            <p className="text-xs text-gray-400">KSh {p.price.toLocaleString()} · Stock: {p.stock_quantity ?? 0}</p>
                            {variants.length > 0 && <Badge className="text-[9px] bg-accent/20 text-accent border-0 mt-1">{variants.length} variants</Badge>}
                          </div>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-white" onClick={() => { setEditingProduct(p); setProductFormOpen(true); }}>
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
              <h3 className="font-bold text-sm text-white">Orders ({orders.length})</h3>
              {orders.length === 0 ? (
                <Card className="bg-[#111827] border-white/10"><CardContent className="text-center py-8">
                  <ShoppingCart className="w-10 h-10 mx-auto mb-2 text-gray-600" />
                  <p className="text-sm text-gray-400">No orders yet</p>
                </CardContent></Card>
              ) : (
                <Card className="bg-[#111827] border-white/10">
                  <CardContent className="p-0">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-white/10">
                            <th className="text-left p-3 text-xs text-gray-400 font-medium">Order ID</th>
                            <th className="text-left p-3 text-xs text-gray-400 font-medium">Amount</th>
                            <th className="text-left p-3 text-xs text-gray-400 font-medium">Status</th>
                            <th className="text-left p-3 text-xs text-gray-400 font-medium">Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {orders.map(o => (
                            <tr key={o.id} className="border-b border-white/5 hover:bg-white/5">
                              <td className="p-3 text-white font-medium">{o.order_number}</td>
                              <td className="p-3 text-white">KSh {Number(o.total_amount || 0).toLocaleString()}</td>
                              <td className="p-3">
                                <Badge className={cn('text-[10px] border-0',
                                  o.status === 'delivered' ? 'bg-emerald-500/20 text-emerald-400' :
                                  o.status === 'shipped' ? 'bg-blue-500/20 text-blue-400' :
                                  o.status === 'pending' ? 'bg-amber-500/20 text-amber-400' :
                                  'bg-gray-500/20 text-gray-400'
                                )}>{o.status}</Badge>
                              </td>
                              <td className="p-3 text-gray-400 text-xs">{new Date(o.created_at).toLocaleDateString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {activeTab === 'wallet' && (
            <div className="space-y-4">
              {/* Balance cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Card className="bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 border-emerald-500/30 bg-[#111827]">
                  <CardContent className="p-4 text-center">
                    <Wallet className="w-6 h-6 mx-auto mb-2 text-emerald-400" />
                    <p className="text-[10px] text-gray-400">Available Balance</p>
                    <p className="text-2xl font-black text-emerald-400">KSh {availableBalance.toLocaleString()}</p>
                  </CardContent>
                </Card>
                <Card className="bg-[#111827] border-white/10">
                  <CardContent className="p-4 text-center">
                    <p className="text-[10px] text-gray-400">Total Earned</p>
                    <p className="text-lg font-bold text-white">KSh {walletBalance.toLocaleString()}</p>
                    <p className="text-[9px] text-gray-500">After {commissionRate}% commission</p>
                  </CardContent>
                </Card>
                <Card className="bg-[#111827] border-white/10">
                  <CardContent className="p-4 text-center">
                    <p className="text-[10px] text-gray-400">Total Withdrawn</p>
                    <p className="text-lg font-bold text-white">KSh {totalWithdrawn.toLocaleString()}</p>
                  </CardContent>
                </Card>
              </div>

              {/* Withdraw form */}
              <Card className="bg-[#111827] border-white/10">
                <CardContent className="p-4 space-y-3">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <ArrowDownToLine className="w-4 h-4" /> Request Withdrawal
                  </h4>
                  <div className="flex items-center gap-2 text-xs text-gray-400 bg-white/5 rounded-xl p-3">
                    {vendor.payout_method === 'bank'
                      ? <><Building className="w-4 h-4" /> Bank Transfer</>
                      : <><Smartphone className="w-4 h-4" /> M-Pesa to {vendor.payout_phone || vendor.phone}</>
                    }
                  </div>
                  <div className="flex gap-2">
                    <Input type="number" placeholder="Amount (min KSh 100)" value={withdrawAmount} onChange={(e) => setWithdrawAmount(e.target.value)} className="flex-1 bg-white/5 border-white/10 text-white" />
                    <Button onClick={handleWithdraw} disabled={withdrawing} className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white">
                      {withdrawing ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Withdraw'}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Payout history */}
              <Card className="bg-[#111827] border-white/10">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-bold text-white">Payout History</CardTitle>
                </CardHeader>
                <CardContent>
                  {payouts.length === 0 ? (
                    <p className="text-sm text-gray-500 text-center py-6">No payouts yet</p>
                  ) : (
                    <div className="space-y-2">
                      {payouts.map((p: any) => (
                        <div key={p.id} className="flex items-center justify-between bg-white/5 rounded-xl p-3">
                          <div>
                            <p className="text-sm font-medium text-white">KSh {Number(p.amount).toLocaleString()}</p>
                            <p className="text-[10px] text-gray-400">{new Date(p.created_at).toLocaleDateString()}</p>
                          </div>
                          <Badge className={cn('text-[10px] border-0',
                            p.status === 'completed' ? 'bg-emerald-500/20 text-emerald-400' :
                            p.status === 'failed' ? 'bg-red-500/20 text-red-400' :
                            'bg-amber-500/20 text-amber-400'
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
            <Card className="bg-[#111827] border-white/10">
              <CardContent className="p-4 space-y-3">
                <h3 className="font-bold text-sm text-white">Store Settings</h3>
                <div className="grid gap-3">
                  {[
                    { label: 'Store Name', value: vendor.store_name },
                    { label: 'Email', value: vendor.email || '' },
                    { label: 'Phone', value: vendor.phone || '' },
                    { label: 'Payout Method', value: vendor.payout_method === 'bank' ? 'Bank Transfer' : 'M-Pesa' },
                    { label: 'Commission Rate', value: `${commissionRate}%` },
                  ].map(f => (
                    <div key={f.label}>
                      <label className="text-xs font-semibold text-gray-400">{f.label}</label>
                      <Input value={f.value} disabled className="mt-1 bg-white/5 border-white/10 text-white" />
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-500">Contact admin to update store settings.</p>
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
