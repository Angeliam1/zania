import React, { useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Store, Search, Edit, CheckCircle, XCircle, Eye, Users, DollarSign, Phone, Mail, MapPin, FileText, Building2, CreditCard, Shield, AlertTriangle, MessageCircle, Trash2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { format } from 'date-fns';

const VendorsManager = () => {
  const queryClient = useQueryClient();
  const [vendors, setVendors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedVendor, setSelectedVendor] = useState<any>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editForm, setEditForm] = useState({ status: '', commission_rate: 10, is_verified: false, rejection_reason: '' });
  const [saving, setSaving] = useState(false);
  const [messageOpen, setMessageOpen] = useState(false);
  const [messageText, setMessageText] = useState('');

  const fetchVendors = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('vendors').select('*').order('created_at', { ascending: false });
    if (error) {
      console.error('SUPABASE ERROR:', error);
      toast({ title: 'Failed to load vendors', description: error.message, variant: 'destructive' });
      setVendors([]);
      setLoading(false);
      return;
    }

    if (data) setVendors(data);
    setLoading(false);
  };

  useEffect(() => { fetchVendors(); }, []);

  const refreshVendorData = async () => {
    await fetchVendors();
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] }),
      queryClient.invalidateQueries({ queryKey: ['vendors'] }),
    ]);
  };

  const filtered = vendors.filter(v => {
    const matchesSearch = v.store_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (v.email?.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || v.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const openEdit = (vendor: any) => {
    setSelectedVendor(vendor);
    setEditForm({
      status: vendor.status,
      commission_rate: vendor.commission_rate ?? 10,
      is_verified: vendor.is_verified ?? false,
      rejection_reason: vendor.rejection_reason || '',
    });
    setEditOpen(true);
  };

  const openDetail = (vendor: any) => {
    setSelectedVendor(vendor);
    setDetailOpen(true);
  };

  const handleSave = async () => {
    if (!selectedVendor) return;
    setSaving(true);
    try {
      const updates: any = {
        status: editForm.status,
        commission_rate: editForm.commission_rate,
        is_verified: editForm.is_verified,
        rejection_reason: editForm.status === 'rejected' ? editForm.rejection_reason : null,
      };

      if (editForm.status === 'active' && selectedVendor.status !== 'active') {
        updates.approved_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from('vendors')
        .update(updates)
        .eq('id', selectedVendor.id);

      if (error) {
        console.error('SUPABASE ERROR:', error);
        toast({ title: 'Update failed', description: error.message, variant: 'destructive' });
        return;
      }

      toast({ title: editForm.status === 'active' ? 'Vendor approved!' : 'Vendor updated' });
      setEditOpen(false);
      await refreshVendorData();
    } finally {
      setSaving(false);
    }
  };

  const quickAction = async (vendorId: string, action: 'approve' | 'reject') => {
    setSaving(true);
    try {
      const updates: any = action === 'approve'
        ? { status: 'active', approved_at: new Date().toISOString(), rejection_reason: null }
        : { status: 'rejected', rejection_reason: 'Application did not meet requirements' };

      const { error } = await supabase
        .from('vendors')
        .update(updates)
        .eq('id', vendorId);

      if (error) {
        console.error('SUPABASE ERROR:', error);
        toast({
          title: action === 'approve' ? 'Approval failed' : 'Rejection failed',
          description: error.message,
          variant: 'destructive',
        });
        return;
      }

      toast({ title: action === 'approve' ? 'Vendor approved' : 'Vendor rejected' });
      await refreshVendorData();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (vendorId: string) => {
    if (!confirm('Are you sure you want to delete this vendor?')) return;

    setSaving(true);

    try {
      const { error } = await supabase
        .from('vendors')
        .delete()
        .eq('id', vendorId);

      if (error) {
        console.error('SUPABASE ERROR:', error);
        toast({ title: 'Delete failed', description: error.message, variant: 'destructive' });
        return;
      }

      toast({ title: 'Vendor deleted' });

      if (selectedVendor?.id === vendorId) {
        setSelectedVendor(null);
        setDetailOpen(false);
        setEditOpen(false);
      }

      await refreshVendorData();
    } finally {
      setSaving(false);
    }
  };

  const sendMessage = async () => {
    if (!selectedVendor || !messageText.trim()) return;
    setSaving(true);
    const { error } = await supabase.from('notifications').insert({
      user_id: selectedVendor.user_id,
      title: 'Message from ZANIA Admin',
      message: messageText.trim(),
      type: 'info',
    });
    if (error) {
      console.error('NOTIFICATION INSERT ERROR:', error);
      toast({ title: 'Failed to send', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Message sent to ' + selectedVendor.store_name });
      setMessageOpen(false);
      setMessageText('');
    }
    setSaving(false);
  };

  const stats = {
    total: vendors.length,
    active: vendors.filter(v => v.status === 'active').length,
    pending: vendors.filter(v => v.status === 'pending').length,
    rejected: vendors.filter(v => v.status === 'rejected').length,
    totalSales: vendors.reduce((sum, v) => sum + (v.total_sales ?? 0), 0),
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Store className="w-6 h-6 text-primary" /> Vendor Management
        </h2>
        <p className="text-muted-foreground text-sm mt-1">Review applications, manage vendors & commissions</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <Card><CardContent className="p-3 text-center">
          <Users className="w-5 h-5 mx-auto text-primary mb-1" />
          <p className="text-xl font-bold">{stats.total}</p>
          <p className="text-[10px] text-muted-foreground">Total</p>
        </CardContent></Card>
        <Card><CardContent className="p-3 text-center">
          <CheckCircle className="w-5 h-5 mx-auto text-emerald-500 mb-1" />
          <p className="text-xl font-bold">{stats.active}</p>
          <p className="text-[10px] text-muted-foreground">Active</p>
        </CardContent></Card>
        <Card className={stats.pending > 0 ? 'border-amber-500/50 bg-amber-500/5' : ''}>
          <CardContent className="p-3 text-center">
            <AlertTriangle className="w-5 h-5 mx-auto text-amber-500 mb-1" />
            <p className="text-xl font-bold">{stats.pending}</p>
            <p className="text-[10px] text-muted-foreground">Pending Review</p>
          </CardContent>
        </Card>
        <Card><CardContent className="p-3 text-center">
          <XCircle className="w-5 h-5 mx-auto text-destructive mb-1" />
          <p className="text-xl font-bold">{stats.rejected}</p>
          <p className="text-[10px] text-muted-foreground">Rejected</p>
        </CardContent></Card>
        <Card><CardContent className="p-3 text-center">
          <DollarSign className="w-5 h-5 mx-auto text-primary mb-1" />
          <p className="text-xl font-bold">KES {stats.totalSales.toLocaleString()}</p>
          <p className="text-[10px] text-muted-foreground">Total Sales</p>
        </CardContent></Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search vendors..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-9" />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-center py-8 text-muted-foreground">Loading...</p>
          ) : filtered.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">No vendors found</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Store</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>KRA PIN</TableHead>
                    <TableHead>Payout</TableHead>
                    <TableHead>Commission</TableHead>
                    <TableHead>Sales</TableHead>
                    <TableHead>Applied</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map(vendor => (
                    <TableRow key={vendor.id} className={vendor.status === 'pending' ? 'bg-amber-500/5' : ''}>
                      <TableCell>
                        <div>
                          <p className="font-semibold">{vendor.store_name}</p>
                          <p className="text-xs text-muted-foreground">{vendor.email}</p>
                          {vendor.is_verified && <Badge variant="secondary" className="text-[10px] mt-0.5">✓ Verified</Badge>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={vendor.status === 'active' ? 'default' : vendor.status === 'pending' ? 'secondary' : 'destructive'}>
                          {vendor.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs">{vendor.kra_pin || '—'}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px]">
                          {vendor.payout_method === 'bank' ? 'Bank' : 'M-Pesa'}
                        </Badge>
                      </TableCell>
                      <TableCell>{vendor.commission_rate ?? 10}%</TableCell>
                      <TableCell>KES {(vendor.total_sales ?? 0).toLocaleString()}</TableCell>
                      <TableCell className="text-xs">{format(new Date(vendor.created_at), 'MMM dd, yyyy')}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openDetail(vendor)} title="View details">
                            <Eye className="w-4 h-4" />
                          </Button>
                          {vendor.status === 'pending' && (
                            <>
                              <Button variant="default" size="icon" className="h-8 w-8" onClick={() => quickAction(vendor.id, 'approve')} title="Approve">
                                <CheckCircle className="w-4 h-4" />
                              </Button>
                              <Button variant="destructive" size="icon" className="h-8 w-8" onClick={() => quickAction(vendor.id, 'reject')} title="Reject">
                                <XCircle className="w-4 h-4" />
                              </Button>
                            </>
                          )}
                          <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => openEdit(vendor)} title="Edit">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => handleDelete(vendor.id)} title="Delete vendor">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                          {vendor.status === 'active' && (
                            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => { setSelectedVendor(vendor); setMessageOpen(true); }} title="Send message">
                              <MessageCircle className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detail Modal */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Store className="w-5 h-5 text-primary" /> {selectedVendor?.store_name}
            </DialogTitle>
          </DialogHeader>
          {selectedVendor && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge variant={selectedVendor.status === 'active' ? 'default' : selectedVendor.status === 'pending' ? 'secondary' : 'destructive'}>
                  {selectedVendor.status}
                </Badge>
                {selectedVendor.is_verified && <Badge className="bg-emerald-500/10 text-emerald-600 border-0">✓ Verified</Badge>}
                {selectedVendor.agreed_to_terms && <Badge variant="outline" className="text-[10px]">Terms Accepted</Badge>}
              </div>

              <Card className="border-border/40"><CardContent className="p-3 space-y-2">
                <h4 className="text-xs font-bold text-muted-foreground uppercase">Business Information</h4>
                {selectedVendor.store_description && <p className="text-sm text-muted-foreground">{selectedVendor.store_description}</p>}
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="flex items-center gap-2"><FileText className="w-3.5 h-3.5 text-muted-foreground" /> <span>{selectedVendor.business_registration || 'No registration'}</span></div>
                  <div className="flex items-center gap-2"><Shield className="w-3.5 h-3.5 text-muted-foreground" /> <span>{selectedVendor.kra_pin || 'No KRA PIN'}</span></div>
                </div>
              </CardContent></Card>

              <Card className="border-border/40"><CardContent className="p-3 space-y-2">
                <h4 className="text-xs font-bold text-muted-foreground uppercase">Contact</h4>
                <div className="space-y-1 text-sm">
                  {selectedVendor.phone && <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-muted-foreground" /> {selectedVendor.phone}</div>}
                  {selectedVendor.email && <div className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-muted-foreground" /> {selectedVendor.email}</div>}
                  {selectedVendor.address && <div className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-muted-foreground" /> {selectedVendor.address}</div>}
                </div>
              </CardContent></Card>

              <Card className="border-border/40"><CardContent className="p-3 space-y-2">
                <h4 className="text-xs font-bold text-muted-foreground uppercase">Payout Details</h4>
                <div className="text-sm">
                  {selectedVendor.payout_method === 'mpesa' ? (
                    <div className="flex items-center gap-2"><CreditCard className="w-3.5 h-3.5 text-muted-foreground" /> M-Pesa: {selectedVendor.mpesa_number || '—'}</div>
                  ) : (
                    <div className="space-y-1">
                      <div className="flex items-center gap-2"><Building2 className="w-3.5 h-3.5 text-muted-foreground" /> {selectedVendor.bank_name || '—'}</div>
                      <p className="text-xs text-muted-foreground">Account: {selectedVendor.bank_account_number || '—'} ({selectedVendor.bank_account_name || '—'})</p>
                    </div>
                  )}
                </div>
              </CardContent></Card>

              <div className="grid grid-cols-3 gap-2 text-center">
                <Card><CardContent className="p-2">
                  <p className="text-lg font-bold">{selectedVendor.total_products ?? 0}</p>
                  <p className="text-[10px] text-muted-foreground">Products</p>
                </CardContent></Card>
                <Card><CardContent className="p-2">
                  <p className="text-lg font-bold">KES {(selectedVendor.total_sales ?? 0).toLocaleString()}</p>
                  <p className="text-[10px] text-muted-foreground">Sales</p>
                </CardContent></Card>
                <Card><CardContent className="p-2">
                  <p className="text-lg font-bold">{selectedVendor.commission_rate ?? 10}%</p>
                  <p className="text-[10px] text-muted-foreground">Commission</p>
                </CardContent></Card>
              </div>

              {selectedVendor.status === 'pending' && (
                <div className="flex gap-2">
                  <Button className="flex-1" onClick={() => { quickAction(selectedVendor.id, 'approve'); setDetailOpen(false); }}>
                    <CheckCircle className="w-4 h-4 mr-1" /> Approve Vendor
                  </Button>
                  <Button variant="destructive" className="flex-1" onClick={() => { openEdit(selectedVendor); setDetailOpen(false); }}>
                    <XCircle className="w-4 h-4 mr-1" /> Reject
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Modal */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit: {selectedVendor?.store_name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Status</Label>
              <Select value={editForm.status} onValueChange={v => setEditForm(f => ({ ...f, status: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="active">Active (Approved)</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {editForm.status === 'rejected' && (
              <div>
                <Label>Rejection Reason</Label>
                <Textarea value={editForm.rejection_reason} onChange={e => setEditForm(f => ({ ...f, rejection_reason: e.target.value }))} placeholder="Explain why this application was rejected..." className="mt-1" />
              </div>
            )}
            <div>
              <Label>Commission Rate (%)</Label>
              <Input type="number" value={editForm.commission_rate} onChange={e => setEditForm(f => ({ ...f, commission_rate: Number(e.target.value) }))} />
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" checked={editForm.is_verified} onChange={e => setEditForm(f => ({ ...f, is_verified: e.target.checked }))} />
              <Label>Verified Vendor Badge</Label>
            </div>
            <Button onClick={handleSave} disabled={saving} className="w-full">
              {saving ? 'Saving...' : 'Update Vendor'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Send Message Modal */}
      <Dialog open={messageOpen} onOpenChange={setMessageOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-primary" /> Message: {selectedVendor?.store_name}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Message</Label>
              <Textarea value={messageText} onChange={e => setMessageText(e.target.value)} placeholder="Type your message to the vendor..." rows={4} className="mt-1" />
            </div>
            <Button onClick={sendMessage} disabled={saving || !messageText.trim()} className="w-full">
              {saving ? 'Sending...' : 'Send Notification'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default VendorsManager;
