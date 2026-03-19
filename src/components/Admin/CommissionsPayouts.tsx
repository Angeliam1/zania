import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DollarSign, TrendingUp, Clock, CheckCircle, Search, Plus } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { format } from 'date-fns';

const CommissionsPayouts = () => {
  const queryClient = useQueryClient();
  const [payoutOpen, setPayoutOpen] = useState(false);
  const [selectedVendorId, setSelectedVendorId] = useState('');
  const [payoutAmount, setPayoutAmount] = useState('');
  const [payoutMethod, setPayoutMethod] = useState('mpesa');
  const [statusFilter, setStatusFilter] = useState('all');

  const { data: vendors } = useQuery({
    queryKey: ['commission-vendors'],
    queryFn: async () => {
      const { data } = await supabase.from('vendors').select('id, store_name, commission_rate, total_sales, status').eq('status', 'active');
      return data || [];
    },
  });

  const { data: payouts, isLoading } = useQuery({
    queryKey: ['vendor-payouts', statusFilter],
    queryFn: async () => {
      let query = supabase
        .from('vendor_payouts')
        .select('*, vendors(store_name)')
        .order('created_at', { ascending: false });

      if (statusFilter !== 'all') query = query.eq('status', statusFilter);
      const { data } = await query;
      return data || [];
    },
  });

  const createPayout = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('vendor_payouts').insert({
        vendor_id: selectedVendorId,
        amount: Number(payoutAmount),
        payment_method: payoutMethod,
        status: 'pending',
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: 'Payout created' });
      setPayoutOpen(false);
      setPayoutAmount('');
      setSelectedVendorId('');
      queryClient.invalidateQueries({ queryKey: ['vendor-payouts'] });
    },
    onError: (err: any) => {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    },
  });

  const updatePayoutStatus = async (id: string, status: string) => {
    const update: any = { status };
    if (status === 'completed') update.payment_reference = `PAY-${Date.now()}`;

    const { error } = await supabase.from('vendor_payouts').update(update).eq('id', id);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: `Payout ${status}` });
      queryClient.invalidateQueries({ queryKey: ['vendor-payouts'] });
    }
  };

  const totalEarnings = vendors?.reduce((sum, v) => sum + (v.total_sales ?? 0), 0) || 0;
  const totalCommissions = vendors?.reduce((sum, v) => sum + ((v.total_sales ?? 0) * (v.commission_rate ?? 10) / 100), 0) || 0;
  const pendingPayouts = payouts?.filter(p => p.status === 'pending').reduce((sum, p) => sum + Number(p.amount), 0) || 0;
  const completedPayouts = payouts?.filter(p => p.status === 'completed').reduce((sum, p) => sum + Number(p.amount), 0) || 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-primary" />
            Commissions & Payouts
          </h2>
          <p className="text-muted-foreground text-sm">Manage vendor earnings and payouts</p>
        </div>
        <Button onClick={() => setPayoutOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Create Payout
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <TrendingUp className="w-5 h-5 mx-auto text-emerald-600 mb-1" />
            <p className="text-xl font-bold">KSh {totalEarnings.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Total Vendor Sales</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <DollarSign className="w-5 h-5 mx-auto text-primary mb-1" />
            <p className="text-xl font-bold">KSh {totalCommissions.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Platform Commissions</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Clock className="w-5 h-5 mx-auto text-amber-600 mb-1" />
            <p className="text-xl font-bold">KSh {pendingPayouts.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Pending Payouts</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <CheckCircle className="w-5 h-5 mx-auto text-emerald-600 mb-1" />
            <p className="text-xl font-bold">KSh {completedPayouts.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Completed Payouts</p>
          </CardContent>
        </Card>
      </div>

      {/* Vendor Commission Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Vendor Commission Rates</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Store</TableHead>
                  <TableHead>Commission Rate</TableHead>
                  <TableHead>Total Sales</TableHead>
                  <TableHead>Platform Earnings</TableHead>
                  <TableHead>Vendor Earnings</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vendors?.map(v => {
                  const rate = v.commission_rate ?? 10;
                  const sales = v.total_sales ?? 0;
                  const platformEarnings = sales * rate / 100;
                  const vendorEarnings = sales - platformEarnings;
                  return (
                    <TableRow key={v.id}>
                      <TableCell className="font-medium">{v.store_name}</TableCell>
                      <TableCell><Badge variant="secondary">{rate}%</Badge></TableCell>
                      <TableCell>KSh {sales.toLocaleString()}</TableCell>
                      <TableCell className="text-emerald-600 font-medium">KSh {platformEarnings.toLocaleString()}</TableCell>
                      <TableCell>KSh {vendorEarnings.toLocaleString()}</TableCell>
                    </TableRow>
                  );
                })}
                {(!vendors || vendors.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground">No active vendors</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Payout History */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <CardTitle className="text-base">Payout History</CardTitle>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payouts?.map(p => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{(p as any).vendors?.store_name || 'Unknown'}</TableCell>
                    <TableCell>KSh {Number(p.amount).toLocaleString()}</TableCell>
                    <TableCell className="capitalize">{p.payment_method || 'N/A'}</TableCell>
                    <TableCell>
                      <Badge variant={p.status === 'completed' ? 'default' : p.status === 'pending' ? 'secondary' : 'destructive'}>
                        {p.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">{format(new Date(p.created_at), 'MMM dd, yyyy')}</TableCell>
                    <TableCell className="text-right">
                      {p.status === 'pending' && (
                        <div className="flex gap-1 justify-end">
                          <Button size="sm" variant="default" onClick={() => updatePayoutStatus(p.id, 'completed')}>
                            Approve
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => updatePayoutStatus(p.id, 'failed')}>
                            Reject
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                {(!payouts || payouts.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground">No payouts found</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Create Payout Dialog */}
      <Dialog open={payoutOpen} onOpenChange={setPayoutOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create New Payout</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Vendor</Label>
              <Select value={selectedVendorId} onValueChange={setSelectedVendorId}>
                <SelectTrigger><SelectValue placeholder="Select vendor" /></SelectTrigger>
                <SelectContent>
                  {vendors?.map(v => (
                    <SelectItem key={v.id} value={v.id}>{v.store_name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Amount (KSh)</Label>
              <Input type="number" value={payoutAmount} onChange={e => setPayoutAmount(e.target.value)} placeholder="0" />
            </div>
            <div>
              <Label>Payment Method</Label>
              <Select value={payoutMethod} onValueChange={setPayoutMethod}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="mpesa">M-Pesa</SelectItem>
                  <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                  <SelectItem value="cash">Cash</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              onClick={() => createPayout.mutate()}
              disabled={!selectedVendorId || !payoutAmount || createPayout.isPending}
              className="w-full"
            >
              {createPayout.isPending ? 'Creating...' : 'Create Payout'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CommissionsPayouts;
