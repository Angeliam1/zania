import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Store, Package, DollarSign, BarChart3, Plus, Settings, Loader2, CheckCircle, Clock, Edit } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { toast } from '@/hooks/use-toast';
import VendorProductForm from '@/components/Vendor/VendorProductForm';

const VendorDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [vendor, setVendor] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [payouts, setPayouts] = useState<any[]>([]);
  const [productFormOpen, setProductFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);

  // Application form
  const [form, setForm] = useState({ store_name: '', store_description: '', phone: '', email: '', address: '' });

  useEffect(() => {
    if (!user) { navigate('/auth'); return; }
    fetchVendor();
  }, [user]);

  const fetchVendor = async () => {
    if (!user) return;
    const { data } = await supabase.from('vendors').select('*').eq('user_id', user.id).maybeSingle();
    setVendor(data);
    if (data?.status === 'active') {
      fetchVendorData(data.id);
    }
    setLoading(false);
  };

  const fetchVendorData = async (vendorId: string) => {
    const [{ data: prods }, { data: pays }] = await Promise.all([
      supabase.from('products').select('*').eq('vendor_id', vendorId).order('created_at', { ascending: false }),
      supabase.from('vendor_payouts').select('*').eq('vendor_id', vendorId).order('created_at', { ascending: false }),
    ]);
    setProducts(prods || []);
    setPayouts(pays || []);
  };

  const handleApply = async () => {
    if (!user || !form.store_name.trim()) {
      toast({ title: "Store name required", variant: "destructive" });
      return;
    }
    setApplying(true);
    const { error } = await supabase.from('vendors').insert({
      user_id: user.id,
      ...form,
    });
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Application submitted!", description: "We'll review your store and get back to you." });
      fetchVendor();
    }
    setApplying(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
        <Footer />
      </div>
    );
  }

  // No vendor profile - show application form
  if (!vendor) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <div className="flex-1 py-10">
          <div className="container mx-auto px-4 max-w-lg">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Store className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-2xl font-black">Become a Seller</h1>
              <p className="text-muted-foreground text-sm mt-2">Join ZANIA marketplace and reach thousands of customers</p>
            </div>

            <Card>
              <CardContent className="p-6 space-y-4">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Store Name *</label>
                  <Input value={form.store_name} onChange={e => setForm(f => ({ ...f, store_name: e.target.value }))} placeholder="Your store name" className="mt-1" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Description</label>
                  <Textarea value={form.store_description} onChange={e => setForm(f => ({ ...f, store_description: e.target.value }))} placeholder="Tell us about your store..." className="mt-1" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Phone</label>
                    <Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+254..." className="mt-1" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Email</label>
                    <Input value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="seller@email.com" className="mt-1" />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Business Address</label>
                  <Input value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} placeholder="Your business location" className="mt-1" />
                </div>
                <Button onClick={handleApply} disabled={applying} className="w-full h-12 rounded-xl font-bold">
                  {applying ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Submitting...</> : 'Apply to Sell'}
                </Button>
              </CardContent>
            </Card>

            <div className="mt-8 grid grid-cols-3 gap-4 text-center">
              {[
                { icon: DollarSign, label: '10% Commission', desc: 'Low marketplace fee' },
                { icon: Package, label: 'Easy Listings', desc: 'Add products fast' },
                { icon: BarChart3, label: 'Sales Dashboard', desc: 'Track performance' },
              ].map(({ icon: Icon, label, desc }) => (
                <div key={label} className="p-3 bg-card rounded-xl border border-border/30">
                  <Icon className="w-5 h-5 text-primary mx-auto mb-1" />
                  <p className="text-xs font-bold">{label}</p>
                  <p className="text-[10px] text-muted-foreground">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Pending approval
  if (vendor.status !== 'active') {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <div className="flex-1 flex items-center justify-center py-16">
          <div className="text-center max-w-sm">
            <div className="w-16 h-16 bg-amber-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Clock className="w-8 h-8 text-amber-600" />
            </div>
            <h2 className="text-xl font-black mb-2">Application Under Review</h2>
            <p className="text-sm text-muted-foreground">Your store "{vendor.store_name}" is being reviewed. We'll notify you once approved.</p>
            <Button variant="outline" className="mt-6" onClick={() => navigate('/')}>Back to Home</Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Approved vendor dashboard
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <div className="flex-1 py-6">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-black flex items-center gap-2">
                <Store className="w-6 h-6 text-primary" />
                {vendor.store_name}
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <Badge className="bg-emerald-500/10 text-emerald-600 border-0">{vendor.is_verified ? 'Verified' : 'Active'}</Badge>
                <span className="text-xs text-muted-foreground">{vendor.commission_rate}% commission</span>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            {[
              { label: 'Products', value: products.length, icon: Package },
              { label: 'Total Sales', value: `KSh ${(vendor.total_sales || 0).toLocaleString()}`, icon: DollarSign },
              { label: 'Payouts', value: payouts.length, icon: BarChart3 },
              { label: 'Commission', value: `${vendor.commission_rate}%`, icon: Settings },
            ].map(({ label, value, icon: Icon }) => (
              <Card key={label}>
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="text-lg font-bold">{value}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Tabs defaultValue="products">
            <TabsList className="bg-muted/30 rounded-xl p-1">
              <TabsTrigger value="products" className="rounded-lg text-xs font-bold">My Products</TabsTrigger>
              <TabsTrigger value="payouts" className="rounded-lg text-xs font-bold">Payouts</TabsTrigger>
              <TabsTrigger value="settings" className="rounded-lg text-xs font-bold">Settings</TabsTrigger>
            </TabsList>

            <TabsContent value="products" className="mt-4">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-sm">My Products</h3>
                    <Button size="sm" onClick={() => { setEditingProduct(null); setProductFormOpen(true); }} className="rounded-xl">
                      <Plus className="w-4 h-4 mr-1" /> Add Product
                    </Button>
                  </div>
                  {products.length === 0 ? (
                    <div className="text-center py-8">
                      <Package className="w-10 h-10 mx-auto mb-2 text-muted-foreground/30" />
                      <p className="text-sm text-muted-foreground">No products yet</p>
                      <Button variant="outline" className="mt-3" onClick={() => { setEditingProduct(null); setProductFormOpen(true); }}>
                        <Plus className="w-4 h-4 mr-1" /> Add Your First Product
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {products.map(p => (
                        <div key={p.id} className="flex items-center gap-3 p-3 bg-muted/20 rounded-xl">
                          <div className="w-12 h-12 bg-background rounded-lg overflow-hidden flex items-center justify-center">
                            {p.image_url ? <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" /> : <Package className="w-5 h-5 text-muted-foreground" />}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium">{p.name}</p>
                            <p className="text-xs text-muted-foreground">KSh {p.price.toLocaleString()} · Stock: {p.stock_quantity ?? 0}</p>
                          </div>
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setEditingProduct(p); setProductFormOpen(true); }}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Badge variant={p.is_active ? 'default' : 'secondary'}>{p.is_active ? 'Active' : 'Inactive'}</Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="payouts" className="mt-4">
              <Card>
                <CardContent className="p-6">
                  {payouts.length === 0 ? (
                    <div className="text-center py-8">
                      <DollarSign className="w-10 h-10 mx-auto mb-2 text-muted-foreground/30" />
                      <p className="text-sm text-muted-foreground">No payouts yet</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {payouts.map(p => (
                        <div key={p.id} className="flex items-center justify-between p-3 bg-muted/20 rounded-xl">
                          <div>
                            <p className="text-sm font-medium">KSh {p.amount.toLocaleString()}</p>
                            <p className="text-xs text-muted-foreground">{new Date(p.created_at).toLocaleDateString()}</p>
                          </div>
                          <Badge variant={p.status === 'completed' ? 'default' : 'secondary'}>{p.status}</Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="settings" className="mt-4">
              <Card>
                <CardContent className="p-6 space-y-4">
                  <h3 className="font-bold">Store Settings</h3>
                  <div className="grid gap-3">
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground">Store Name</label>
                      <Input value={vendor.store_name} disabled className="mt-1" />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground">Email</label>
                      <Input value={vendor.email || ''} disabled className="mt-1" />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground">Phone</label>
                      <Input value={vendor.phone || ''} disabled className="mt-1" />
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">Contact admin to update store settings.</p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
      <Footer />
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
