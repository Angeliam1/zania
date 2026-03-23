import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Store, Package, DollarSign, BarChart3, Plus, Loader2, Clock, Edit, ShoppingCart, TrendingUp, Eye } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { toast } from '@/hooks/use-toast';
import VendorProductForm from '@/components/Vendor/VendorProductForm';
import VendorOnboarding from '@/components/Vendor/VendorOnboarding';
import VendorWallet from '@/components/Vendor/VendorWallet';
import MarketplaceHeader from '@/components/Marketplace/MarketplaceHeader';
import MarketplaceBottomNav from '@/components/Marketplace/MarketplaceBottomNav';

const VendorDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [vendor, setVendor] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [payouts, setPayouts] = useState<any[]>([]);
  const [productFormOpen, setProductFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);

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

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <MarketplaceHeader />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
        <Footer />
      </div>
    );
  }

  // No vendor - show onboarding wizard
  if (!vendor) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <MarketplaceHeader />
        <div className="flex-1 py-6 md:py-10">
          <div className="container mx-auto px-4">
            <VendorOnboarding onComplete={fetchVendor} />
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Pending / Rejected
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
              {vendor.status === 'rejected'
                ? (vendor as any).rejection_reason || 'Your application was not approved. Please contact support for details.'
                : `Your store "${vendor.store_name}" is being reviewed. You'll be notified within 24-48 hours.`}
            </p>
            <Button variant="outline" className="mt-6" onClick={() => navigate('/')}>Back to Home</Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Active vendor
  const totalStock = products.reduce((sum, p) => sum + (p.stock_quantity || 0), 0);
  const totalVariants = products.reduce((sum, p) => sum + (p.product_variants?.length || 0), 0);
  const pendingOrders = orders.filter(o => o.status === 'pending').length;
  const commissionRate = vendor.commission_rate || 10;
  const totalSales = vendor.total_sales || 0;
  const estimatedEarnings = totalSales * (1 - commissionRate / 100);
  const platformFee = totalSales * (commissionRate / 100);

  return (
    <div className="min-h-screen flex flex-col bg-background pb-16 md:pb-0">
      <MarketplaceHeader />
      <div className="flex-1 py-4 md:py-6">
        <div className="container mx-auto px-3 md:px-4 max-w-6xl">
          {/* Store header */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-xl md:text-2xl font-black flex items-center gap-2">
                <Store className="w-5 h-5 text-primary" />
                {vendor.store_name}
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <Badge className="bg-emerald-500/10 text-emerald-600 border-0 text-[10px]">
                  {vendor.is_verified ? '✓ Verified' : 'Active'}
                </Badge>
                <span className="text-[10px] text-muted-foreground">{commissionRate}% commission</span>
              </div>
            </div>
          </div>

          {/* Earnings Summary */}
          <Card className="mb-4 bg-gradient-to-r from-primary/5 to-accent/5 border-primary/20">
            <CardContent className="p-4">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <p className="text-[10px] text-muted-foreground font-medium">Total Sales</p>
                  <p className="text-base md:text-lg font-black text-foreground">KSh {totalSales.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground font-medium">Your Earnings</p>
                  <p className="text-base md:text-lg font-black text-emerald-600">KSh {estimatedEarnings.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground font-medium">Platform Fee</p>
                  <p className="text-base md:text-lg font-black text-muted-foreground">KSh {platformFee.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mb-4">
            {[
              { label: 'Products', value: products.length, icon: Package, color: 'text-primary' },
              { label: 'Variants', value: totalVariants, icon: Eye, color: 'text-purple-500' },
              { label: 'Orders', value: orders.length, icon: ShoppingCart, color: 'text-accent' },
              { label: 'Stock', value: totalStock, icon: TrendingUp, color: 'text-emerald-500' },
              { label: 'Pending', value: pendingOrders, icon: Clock, color: 'text-amber-500' },
            ].map(({ label, value, icon: Icon, color }) => (
              <Card key={label}>
                <CardContent className="p-3 flex items-center gap-2">
                  <Icon className={`w-4 h-4 ${color} shrink-0`} />
                  <div className="min-w-0">
                    <p className="text-[10px] text-muted-foreground">{label}</p>
                    <p className="text-sm font-bold truncate">{value}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Tabs defaultValue="products">
            <TabsList className="bg-muted/30 rounded-xl p-1 w-full md:w-auto">
              <TabsTrigger value="products" className="rounded-lg text-xs font-bold flex-1 md:flex-none">Products</TabsTrigger>
              <TabsTrigger value="orders" className="rounded-lg text-xs font-bold flex-1 md:flex-none">Orders</TabsTrigger>
              <TabsTrigger value="payouts" className="rounded-lg text-xs font-bold flex-1 md:flex-none">Payouts</TabsTrigger>
              <TabsTrigger value="settings" className="rounded-lg text-xs font-bold flex-1 md:flex-none">Settings</TabsTrigger>
            </TabsList>

            <TabsContent value="products" className="mt-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-sm">My Products ({products.length})</h3>
                <Button size="sm" onClick={() => { setEditingProduct(null); setProductFormOpen(true); }} className="rounded-xl">
                  <Plus className="w-4 h-4 mr-1" /> Add Product
                </Button>
              </div>
              {products.length === 0 ? (
                <Card><CardContent className="text-center py-8">
                  <Package className="w-10 h-10 mx-auto mb-2 text-muted-foreground/30" />
                  <p className="text-sm text-muted-foreground">No products yet</p>
                  <Button variant="outline" className="mt-3" onClick={() => { setEditingProduct(null); setProductFormOpen(true); }}>
                    <Plus className="w-4 h-4 mr-1" /> Add Your First Product
                  </Button>
                </CardContent></Card>
              ) : (
                <div className="space-y-2">
                  {products.map(p => {
                    const variants = p.product_variants || [];
                    const variantNames = [...new Set(variants.map((v: any) => v.name).filter(Boolean))];
                    return (
                      <Card key={p.id}>
                        <CardContent className="p-3">
                          <div className="flex gap-3">
                            <div className="w-14 h-14 bg-muted rounded-lg overflow-hidden flex items-center justify-center shrink-0">
                              {p.image_url ? <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" /> : <Package className="w-5 h-5 text-muted-foreground" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium line-clamp-1">{p.name}</p>
                              <p className="text-xs text-muted-foreground">KSh {p.price.toLocaleString()} · Stock: {p.stock_quantity ?? 0}</p>
                              {variants.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-1">
                                  <Badge variant="secondary" className="text-[9px] h-4">{variants.length} variants</Badge>
                                  {variantNames.map((n: string) => <Badge key={n} variant="outline" className="text-[9px] h-4">{n}</Badge>)}
                                </div>
                              )}
                            </div>
                            <div className="flex flex-col items-end gap-1 shrink-0">
                              <Badge variant={p.is_active ? 'default' : 'secondary'} className="text-[9px]">{p.is_active ? 'Active' : 'Off'}</Badge>
                              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setEditingProduct(p); setProductFormOpen(true); }}>
                                <Edit className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </TabsContent>

            <TabsContent value="orders" className="mt-4">
              <h3 className="font-bold text-sm mb-3">My Orders ({orders.length})</h3>
              {orders.length === 0 ? (
                <Card><CardContent className="text-center py-8">
                  <ShoppingCart className="w-10 h-10 mx-auto mb-2 text-muted-foreground/30" />
                  <p className="text-sm text-muted-foreground">No orders yet</p>
                </CardContent></Card>
              ) : (
                <div className="space-y-2">
                  {orders.map(o => (
                    <Card key={o.id}><CardContent className="p-3 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">{o.order_number}</p>
                        <p className="text-xs text-muted-foreground">KSh {Number(o.total_amount || 0).toLocaleString()} · {new Date(o.created_at).toLocaleDateString()}</p>
                      </div>
                      <Badge variant={o.status === 'delivered' ? 'default' : o.status === 'pending' ? 'secondary' : 'outline'} className="text-[10px]">{o.status}</Badge>
                    </CardContent></Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="payouts" className="mt-4">
              <h3 className="font-bold text-sm mb-3">Payouts</h3>
              {payouts.length === 0 ? (
                <Card><CardContent className="text-center py-8">
                  <DollarSign className="w-10 h-10 mx-auto mb-2 text-muted-foreground/30" />
                  <p className="text-sm text-muted-foreground">No payouts yet</p>
                </CardContent></Card>
              ) : (
                <div className="space-y-2">
                  {payouts.map(p => (
                    <Card key={p.id}><CardContent className="p-3 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">KSh {p.amount.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">{new Date(p.created_at).toLocaleDateString()}</p>
                      </div>
                      <Badge variant={p.status === 'completed' ? 'default' : 'secondary'}>{p.status}</Badge>
                    </CardContent></Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="settings" className="mt-4">
              <Card><CardContent className="p-4 space-y-3">
                <h3 className="font-bold text-sm">Store Settings</h3>
                <div className="grid gap-3">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Store Name</label>
                    <Input value={vendor.store_name} disabled className="mt-1" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground">Email</label>
                      <Input value={vendor.email || ''} disabled className="mt-1" />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground">Phone</label>
                      <Input value={vendor.phone || ''} disabled className="mt-1" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground">Payout Method</label>
                      <Input value={(vendor as any).payout_method === 'bank' ? 'Bank Transfer' : 'M-Pesa'} disabled className="mt-1" />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground">Commission Rate</label>
                      <Input value={`${vendor.commission_rate || 10}%`} disabled className="mt-1" />
                    </div>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">Contact admin to update store settings.</p>
              </CardContent></Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
      <Footer />
      <MarketplaceBottomNav />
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
