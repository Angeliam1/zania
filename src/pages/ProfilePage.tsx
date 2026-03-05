import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { User, MapPin, Phone, Mail, Package, Heart, Settings, Shield, CreditCard, Plus, Minus, Pencil, Calendar, Loader2, RefreshCw, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useWishlist } from '@/hooks/useWishlist';
import { useOrders } from '@/hooks/useOrders';
import { useCart } from '@/context/CartContext';
import { useCustomerTransactions } from '@/hooks/useCustomerTransactions';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SavedAddresses from '@/components/Profile/SavedAddresses';
import OrderEditor from '@/components/Profile/OrderEditor';
import OrderStatusBadge from '@/components/Orders/OrderStatusBadge';
import { format } from 'date-fns';

const ProfilePage = () => {
  const { user, profile, logout, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const { wishlistItems, removeFromWishlist } = useWishlist();
  const { orders, fetchOrders } = useOrders();
  const { addItem } = useCart();
  const { transactions } = useCustomerTransactions();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', phone: '',
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        firstName: profile.first_name || '',
        lastName: profile.last_name || '',
        email: user?.email || '',
        phone: profile.phone || '',
      });
    }
  }, [profile, user]);

  useEffect(() => {
    if (!user || user.is_anonymous) navigate('/auth');
  }, [user, navigate]);

  const handleSaveProfile = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      const { error } = await supabase.from('profiles').update({
        first_name: formData.firstName,
        last_name: formData.lastName,
        phone: formData.phone,
      }).eq('id', user.id);
      if (error) throw error;
      await refreshProfile();
      toast({ title: 'Profile updated', description: 'Your changes have been saved.' });
      setIsEditing(false);
    } catch {
      toast({ title: 'Error', description: 'Failed to update profile.', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddToCart = (item: any) => {
    if (item.product) {
      addItem({
        id: item.product.id, name: item.product.name, price: item.product.price,
        image: item.product.image || '/placeholder.svg', rating: 4.5, reviews: 0,
        category: 'Electronics', brand: 'Generic', description: item.product.description || '',
        features: [], inStock: item.product.is_active,
      });
      toast({ title: 'Added to cart', description: `${item.product.name} added.` });
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  if (!user) return null;

  const memberSince = user.created_at ? format(new Date(user.created_at), 'MMM yyyy') : 'N/A';

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <div className="flex-1 py-6 md:py-10">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Account Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">My Account</h1>
              <p className="text-muted-foreground text-sm mt-1">
                Welcome back, {profile?.first_name || 'there'}
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => navigate('/orders')}>
                <Package className="h-4 w-4 mr-1.5" /> My Orders
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-1.5" /> Sign Out
              </Button>
            </div>
          </div>

          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3 md:grid-cols-6 h-auto gap-1 bg-muted/50 p-1 rounded-xl">
              <TabsTrigger value="profile" className="rounded-lg text-xs py-2">Profile</TabsTrigger>
              <TabsTrigger value="addresses" className="rounded-lg text-xs py-2">Addresses</TabsTrigger>
              <TabsTrigger value="orders" className="rounded-lg text-xs py-2">Orders</TabsTrigger>
              <TabsTrigger value="balance" className="rounded-lg text-xs py-2">Balance</TabsTrigger>
              <TabsTrigger value="wishlist" className="rounded-lg text-xs py-2">Wishlist</TabsTrigger>
              <TabsTrigger value="settings" className="rounded-lg text-xs py-2">Settings</TabsTrigger>
            </TabsList>

            {/* Profile Tab */}
            <TabsContent value="profile">
              <div className="grid lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <User className="h-5 w-5" /> Personal Information
                    </CardTitle>
                    <Button variant={isEditing ? "default" : "outline"} size="sm" onClick={() => setIsEditing(!isEditing)}>
                      {isEditing ? 'Cancel' : <><Pencil className="h-3.5 w-3.5 mr-1" /> Edit</>}
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>First Name</Label>
                        <Input value={formData.firstName} onChange={e => setFormData(f => ({ ...f, firstName: e.target.value }))} disabled={!isEditing} />
                      </div>
                      <div>
                        <Label>Last Name</Label>
                        <Input value={formData.lastName} onChange={e => setFormData(f => ({ ...f, lastName: e.target.value }))} disabled={!isEditing} />
                      </div>
                    </div>
                    <div>
                      <Label>Email</Label>
                      <Input value={formData.email} disabled className="bg-muted/50" />
                      <p className="text-[10px] text-muted-foreground mt-1">Email cannot be changed here</p>
                    </div>
                    <div>
                      <Label>Phone</Label>
                      <Input value={formData.phone} onChange={e => setFormData(f => ({ ...f, phone: e.target.value }))} disabled={!isEditing} placeholder="+254..." />
                    </div>
                    {isEditing && (
                      <Button onClick={handleSaveProfile} className="w-full" disabled={isSaving}>
                        {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                        Save Changes
                      </Button>
                    )}
                  </CardContent>
                </Card>

                <div className="space-y-4">
                  <Card>
                    <CardContent className="pt-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Total Orders</span>
                        <Badge variant="secondary">{orders.length}</Badge>
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Wishlist</span>
                        <Badge variant="secondary">{wishlistItems.length}</Badge>
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Member Since</span>
                        <span className="text-sm font-medium">{memberSince}</span>
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Balance</span>
                        <Badge variant="outline" className="font-mono">KSh {(profile?.balance || 0).toLocaleString()}</Badge>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            {/* Addresses Tab */}
            <TabsContent value="addresses">
              <SavedAddresses />
            </TabsContent>

            {/* Orders Tab */}
            <TabsContent value="orders">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold flex items-center gap-2">
                    <Package className="h-5 w-5" /> My Orders
                  </h2>
                  <Button variant="outline" size="sm" onClick={() => fetchOrders()}>
                    <RefreshCw className="h-3.5 w-3.5 mr-1" /> Refresh
                  </Button>
                </div>

                {orders.length === 0 ? (
                  <Card>
                    <CardContent className="py-12 text-center">
                      <Package className="h-12 w-12 mx-auto mb-3 text-muted-foreground/40" />
                      <p className="text-muted-foreground">No orders yet</p>
                      <Button className="mt-4" onClick={() => navigate('/products')}>Start Shopping</Button>
                    </CardContent>
                  </Card>
                ) : (
                  orders.map(order => (
                    <Card key={order.id}>
                      <CardContent className="p-4 md:p-6">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-semibold text-sm">#{order.order_number}</span>
                              <OrderStatusBadge status={order.status} />
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {format(new Date(order.created_at), 'MMM dd, yyyy · h:mm a')}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold">KSh {order.total_amount.toLocaleString()}</p>
                            <p className="text-xs text-muted-foreground">
                              {Array.isArray(order.items) ? order.items.length : 0} item(s) · {order.payment_method}
                            </p>
                          </div>
                        </div>

                        {/* Items preview */}
                        <div className="space-y-2 mb-4">
                          {(Array.isArray(order.items) ? order.items : []).slice(0, 3).map((item: any, idx: number) => (
                            <div key={idx} className="flex items-center gap-3 text-sm">
                              <img src={item.product?.image || '/placeholder.svg'} alt="" className="w-10 h-10 rounded object-cover border" />
                              <div className="flex-1 min-w-0">
                                <p className="truncate font-medium text-xs">{item.product?.name}</p>
                                <p className="text-xs text-muted-foreground">Qty: {item.quantity} × KSh {(item.product?.price || 0).toLocaleString()}</p>
                              </div>
                            </div>
                          ))}
                          {Array.isArray(order.items) && order.items.length > 3 && (
                            <p className="text-xs text-muted-foreground">+{order.items.length - 3} more items</p>
                          )}
                        </div>

                        {/* Shipping info */}
                        {order.shipping_info && (
                          <div className="bg-muted/30 rounded-lg p-3 mb-4 text-xs">
                            <div className="flex items-start gap-2">
                              <MapPin className="h-3.5 w-3.5 mt-0.5 text-muted-foreground" />
                              <div>
                                <p className="font-medium">{order.shipping_info.name}</p>
                                <p className="text-muted-foreground">
                                  {order.shipping_info.address}, {order.shipping_info.city}, {order.shipping_info.county}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Pending order editor */}
                        {order.status === 'pending' && (
                          <OrderEditor order={order} onUpdated={fetchOrders} />
                        )}

                        {/* Reorder button for delivered/cancelled */}
                        {(order.status === 'delivered' || order.status === 'cancelled') && (
                          <Button variant="outline" size="sm" className="w-full" onClick={() => {
                            (Array.isArray(order.items) ? order.items : []).forEach((item: any) => {
                              if (item.product) handleAddToCart(item);
                            });
                            toast({ title: 'Items added to cart', description: 'You can now proceed to checkout.' });
                          }}>
                            <RefreshCw className="h-3.5 w-3.5 mr-1.5" /> Reorder
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>

            {/* Balance Tab */}
            <TabsContent value="balance">
              <div className="grid gap-6">
                <Card>
                  <CardContent className="py-8 text-center">
                    <div className="text-4xl font-bold text-primary mb-2">
                      KSh {(profile?.balance || 0).toLocaleString()}
                    </div>
                    <p className="text-muted-foreground mb-6">Available Balance</p>
                    <div className="flex gap-3 justify-center">
                      <Button onClick={() => toast({ title: 'Coming Soon', description: 'Account top-up will be available soon!' })}>
                        <Plus className="h-4 w-4 mr-1" /> Add Money
                      </Button>
                      <Button variant="outline" onClick={() => navigate('/orders')}>
                        <Package className="h-4 w-4 mr-1" /> View Orders
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader><CardTitle>Transaction History</CardTitle></CardHeader>
                  <CardContent>
                    {transactions.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <CreditCard className="h-12 w-12 mx-auto mb-3 opacity-40" />
                        <p>No transactions yet</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {transactions.slice(0, 10).map(t => (
                          <div key={t.id} className="flex items-center justify-between p-3 border rounded-lg">
                            <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-full ${t.transaction_type === 'credit' || t.transaction_type === 'refund' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                {t.transaction_type === 'credit' || t.transaction_type === 'refund' ? <Plus className="h-4 w-4" /> : <Minus className="h-4 w-4" />}
                              </div>
                              <div>
                                <p className="font-medium text-sm capitalize">{t.transaction_type}</p>
                                <p className="text-xs text-muted-foreground">{t.description || 'No description'}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className={`font-medium text-sm ${t.transaction_type === 'credit' || t.transaction_type === 'refund' ? 'text-emerald-600' : 'text-red-600'}`}>
                                {t.transaction_type === 'credit' || t.transaction_type === 'refund' ? '+' : '-'}KSh {t.amount.toLocaleString()}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Wishlist Tab */}
            <TabsContent value="wishlist">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Heart className="h-5 w-5" /> Wishlist ({wishlistItems.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {wishlistItems.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Heart className="h-12 w-12 mx-auto mb-3 opacity-40" />
                      <p>Your wishlist is empty</p>
                      <Button className="mt-4" onClick={() => navigate('/products')}>Browse Products</Button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {wishlistItems.map(item => (
                        <div key={item.id} className="border rounded-xl p-4">
                          <img src={item.product?.image || '/placeholder.svg'} alt={item.product?.name} className="w-full h-32 object-cover rounded-lg mb-3" />
                          <h4 className="font-medium text-sm mb-1">{item.product?.name}</h4>
                          <p className="text-primary font-bold mb-3">KSh {item.product?.price.toLocaleString()}</p>
                          <div className="flex gap-2">
                            <Button size="sm" className="flex-1" onClick={() => handleAddToCart(item)}>Add to Cart</Button>
                            <Button size="sm" variant="outline" onClick={() => removeFromWishlist(item.product_id)}>Remove</Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Settings Tab */}
            <TabsContent value="settings">
              <div className="grid gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Settings className="h-5 w-5" /> Preferences
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {[
                      { title: 'Email Notifications', desc: 'Order updates and promotions' },
                      { title: 'SMS Notifications', desc: 'Delivery and order alerts' },
                    ].map(item => (
                      <div key={item.title}>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-sm">{item.title}</p>
                            <p className="text-xs text-muted-foreground">{item.desc}</p>
                          </div>
                          <Button variant="outline" size="sm">Configure</Button>
                        </div>
                        <Separator className="mt-4" />
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="h-5 w-5" /> Security
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/reset-password')}>
                      Change Password
                    </Button>
                    <Button variant="destructive" className="w-full justify-start">
                      Delete Account
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default ProfilePage;
