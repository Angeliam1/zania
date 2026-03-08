import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CreditCard, Plus, Edit, Trash2, Calendar, DollarSign, Users } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { format } from 'date-fns';

interface BNPLPlan {
  id: string;
  name: string;
  installments: number;
  interest_rate: number;
  min_order_amount: number;
  max_order_amount: number;
  is_active: boolean | null;
  created_at: string;
}

interface BNPLOrder {
  id: string;
  user_id: string;
  order_id: string | null;
  plan_id: string | null;
  total_amount: number;
  installment_amount: number;
  total_installments: number;
  installments_paid: number | null;
  status: string;
  next_due_date: string | null;
  created_at: string;
}

const defaultPlanForm = {
  name: '',
  installments: 3,
  interest_rate: 0,
  min_order_amount: 5000,
  max_order_amount: 500000,
  is_active: true,
};

const BNPLManager = () => {
  const [plans, setPlans] = useState<BNPLPlan[]>([]);
  const [orders, setOrders] = useState<BNPLOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<BNPLPlan | null>(null);
  const [form, setForm] = useState(defaultPlanForm);
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    const [plansRes, ordersRes] = await Promise.all([
      supabase.from('bnpl_plans').select('*').order('installments', { ascending: true }),
      supabase.from('bnpl_orders').select('*').order('created_at', { ascending: false }).limit(100),
    ]);
    if (plansRes.data) setPlans(plansRes.data);
    if (ordersRes.data) setOrders(ordersRes.data);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const openCreate = () => { setEditingPlan(null); setForm(defaultPlanForm); setDialogOpen(true); };
  const openEdit = (plan: BNPLPlan) => {
    setEditingPlan(plan);
    setForm({
      name: plan.name,
      installments: plan.installments,
      interest_rate: plan.interest_rate,
      min_order_amount: plan.min_order_amount,
      max_order_amount: plan.max_order_amount,
      is_active: plan.is_active ?? true,
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) { toast({ title: 'Name required', variant: 'destructive' }); return; }
    setSaving(true);
    const payload = { ...form, interest_rate: Number(form.interest_rate), installments: Number(form.installments), min_order_amount: Number(form.min_order_amount), max_order_amount: Number(form.max_order_amount) };

    const { error } = editingPlan
      ? await supabase.from('bnpl_plans').update(payload).eq('id', editingPlan.id)
      : await supabase.from('bnpl_plans').insert(payload);

    if (error) toast({ title: 'Failed', description: error.message, variant: 'destructive' });
    else { toast({ title: editingPlan ? 'Plan updated' : 'Plan created' }); setDialogOpen(false); fetchData(); }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this plan?')) return;
    const { error } = await supabase.from('bnpl_plans').delete().eq('id', id);
    if (!error) { toast({ title: 'Plan deleted' }); fetchData(); }
  };

  const toggleActive = async (plan: BNPLPlan) => {
    await supabase.from('bnpl_plans').update({ is_active: !plan.is_active }).eq('id', plan.id);
    fetchData();
  };

  const activeOrders = orders.filter(o => o.status === 'active').length;
  const totalOutstanding = orders.filter(o => o.status === 'active').reduce((sum, o) => sum + (o.total_amount - (o.installments_paid ?? 0) * o.installment_amount), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-primary" />
            Buy Now Pay Later
          </h2>
          <p className="text-muted-foreground text-sm mt-1">Manage installment plans and BNPL orders</p>
        </div>
        <Button onClick={openCreate} className="gap-2"><Plus className="w-4 h-4" /> Add Plan</Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardContent className="p-4 text-center">
          <CreditCard className="w-5 h-5 mx-auto text-primary mb-1" />
          <p className="text-2xl font-bold">{plans.length}</p>
          <p className="text-xs text-muted-foreground">Plans</p>
        </CardContent></Card>
        <Card><CardContent className="p-4 text-center">
          <Users className="w-5 h-5 mx-auto text-primary mb-1" />
          <p className="text-2xl font-bold">{activeOrders}</p>
          <p className="text-xs text-muted-foreground">Active Orders</p>
        </CardContent></Card>
        <Card><CardContent className="p-4 text-center">
          <DollarSign className="w-5 h-5 mx-auto text-primary mb-1" />
          <p className="text-2xl font-bold">KES {totalOutstanding.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">Outstanding</p>
        </CardContent></Card>
        <Card><CardContent className="p-4 text-center">
          <Calendar className="w-5 h-5 mx-auto text-primary mb-1" />
          <p className="text-2xl font-bold">{orders.length}</p>
          <p className="text-xs text-muted-foreground">Total Orders</p>
        </CardContent></Card>
      </div>

      <Tabs defaultValue="plans">
        <TabsList>
          <TabsTrigger value="plans">Plans</TabsTrigger>
          <TabsTrigger value="orders">Orders ({orders.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="plans">
          <Card>
            <CardContent className="pt-6">
              {plans.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No plans yet</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Plan</TableHead>
                      <TableHead>Installments</TableHead>
                      <TableHead>Interest</TableHead>
                      <TableHead>Min/Max</TableHead>
                      <TableHead>Active</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {plans.map(plan => (
                      <TableRow key={plan.id}>
                        <TableCell className="font-semibold">{plan.name}</TableCell>
                        <TableCell>{plan.installments}x</TableCell>
                        <TableCell>{plan.interest_rate}%</TableCell>
                        <TableCell className="text-sm">KES {plan.min_order_amount.toLocaleString()} - {plan.max_order_amount.toLocaleString()}</TableCell>
                        <TableCell>
                          <Switch checked={plan.is_active ?? false} onCheckedChange={() => toggleActive(plan)} />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="outline" size="icon" onClick={() => openEdit(plan)}><Edit className="w-4 h-4" /></Button>
                            <Button variant="outline" size="icon" className="text-destructive" onClick={() => handleDelete(plan.id)}><Trash2 className="w-4 h-4" /></Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orders">
          <Card>
            <CardContent className="pt-6">
              {orders.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No BNPL orders yet</p>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Installment</TableHead>
                        <TableHead>Progress</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Next Due</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orders.map(order => (
                        <TableRow key={order.id}>
                          <TableCell className="text-sm">{format(new Date(order.created_at), 'MMM dd, yyyy')}</TableCell>
                          <TableCell>KES {order.total_amount.toLocaleString()}</TableCell>
                          <TableCell>KES {order.installment_amount.toLocaleString()}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{order.installments_paid ?? 0}/{order.total_installments}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={order.status === 'active' ? 'default' : order.status === 'completed' ? 'secondary' : 'destructive'}>
                              {order.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm">
                            {order.next_due_date ? format(new Date(order.next_due_date), 'MMM dd') : '-'}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Plan Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{editingPlan ? 'Edit Plan' : 'Create Plan'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Plan Name *</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Pay in 3" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Installments</Label><Input type="number" value={form.installments} onChange={e => setForm(f => ({ ...f, installments: Number(e.target.value) }))} /></div>
              <div><Label>Interest Rate (%)</Label><Input type="number" value={form.interest_rate} onChange={e => setForm(f => ({ ...f, interest_rate: Number(e.target.value) }))} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Min Amount (KES)</Label><Input type="number" value={form.min_order_amount} onChange={e => setForm(f => ({ ...f, min_order_amount: Number(e.target.value) }))} /></div>
              <div><Label>Max Amount (KES)</Label><Input type="number" value={form.max_order_amount} onChange={e => setForm(f => ({ ...f, max_order_amount: Number(e.target.value) }))} /></div>
            </div>
            <Button onClick={handleSave} disabled={saving} className="w-full">{saving ? 'Saving...' : editingPlan ? 'Update' : 'Create'}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BNPLManager;
