import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Store, Search, Edit, CheckCircle, XCircle, Eye, Users, DollarSign } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { format } from 'date-fns';

interface Vendor {
  id: string;
  store_name: string;
  email: string | null;
  phone: string | null;
  status: string;
  is_verified: boolean | null;
  commission_rate: number | null;
  total_sales: number | null;
  total_products: number | null;
  created_at: string;
}

const VendorsManager = () => {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({ status: '', commission_rate: 10, is_verified: false });
  const [saving, setSaving] = useState(false);

  const fetchVendors = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('vendors').select('*').order('created_at', { ascending: false });
    if (!error && data) setVendors(data);
    setLoading(false);
  };

  useEffect(() => { fetchVendors(); }, []);

  const filtered = vendors.filter(v => {
    const matchesSearch = v.store_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (v.email?.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || v.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const openEdit = (vendor: Vendor) => {
    setSelectedVendor(vendor);
    setEditForm({
      status: vendor.status,
      commission_rate: vendor.commission_rate ?? 10,
      is_verified: vendor.is_verified ?? false,
    });
    setEditOpen(true);
  };

  const handleSave = async () => {
    if (!selectedVendor) return;
    setSaving(true);
    const { error } = await supabase.from('vendors').update({
      status: editForm.status,
      commission_rate: editForm.commission_rate,
      is_verified: editForm.is_verified,
    }).eq('id', selectedVendor.id);

    if (error) {
      toast({ title: 'Update failed', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Vendor updated' });
      setEditOpen(false);
      fetchVendors();
    }
    setSaving(false);
  };

  const stats = {
    total: vendors.length,
    active: vendors.filter(v => v.status === 'active').length,
    pending: vendors.filter(v => v.status === 'pending').length,
    totalSales: vendors.reduce((sum, v) => sum + (v.total_sales ?? 0), 0),
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Store className="w-6 h-6 text-primary" />
          Vendor Management
        </h2>
        <p className="text-muted-foreground text-sm mt-1">Manage marketplace vendors, commissions & verification</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardContent className="p-4 text-center">
          <Users className="w-5 h-5 mx-auto text-primary mb-1" />
          <p className="text-2xl font-bold">{stats.total}</p>
          <p className="text-xs text-muted-foreground">Total Vendors</p>
        </CardContent></Card>
        <Card><CardContent className="p-4 text-center">
          <CheckCircle className="w-5 h-5 mx-auto text-green-500 mb-1" />
          <p className="text-2xl font-bold">{stats.active}</p>
          <p className="text-xs text-muted-foreground">Active</p>
        </CardContent></Card>
        <Card><CardContent className="p-4 text-center">
          <XCircle className="w-5 h-5 mx-auto text-yellow-500 mb-1" />
          <p className="text-2xl font-bold">{stats.pending}</p>
          <p className="text-xs text-muted-foreground">Pending</p>
        </CardContent></Card>
        <Card><CardContent className="p-4 text-center">
          <DollarSign className="w-5 h-5 mx-auto text-primary mb-1" />
          <p className="text-2xl font-bold">KES {stats.totalSales.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">Total Sales</p>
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
                    <TableHead>Commission</TableHead>
                    <TableHead>Products</TableHead>
                    <TableHead>Sales</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map(vendor => (
                    <TableRow key={vendor.id}>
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
                      <TableCell>{vendor.commission_rate ?? 10}%</TableCell>
                      <TableCell>{vendor.total_products ?? 0}</TableCell>
                      <TableCell>KES {(vendor.total_sales ?? 0).toLocaleString()}</TableCell>
                      <TableCell className="text-sm">{format(new Date(vendor.created_at), 'MMM dd, yyyy')}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" size="icon" onClick={() => openEdit(vendor)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Vendor: {selectedVendor?.store_name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Status</Label>
              <Select value={editForm.status} onValueChange={v => setEditForm(f => ({ ...f, status: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Commission Rate (%)</Label>
              <Input type="number" value={editForm.commission_rate} onChange={e => setEditForm(f => ({ ...f, commission_rate: Number(e.target.value) }))} />
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" checked={editForm.is_verified} onChange={e => setEditForm(f => ({ ...f, is_verified: e.target.checked }))} />
              <Label>Verified Vendor</Label>
            </div>
            <Button onClick={handleSave} disabled={saving} className="w-full">
              {saving ? 'Saving...' : 'Update Vendor'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default VendorsManager;
