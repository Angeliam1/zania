import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { MapPin, Plus, Pencil, Trash2, Star } from 'lucide-react';
import { useSavedAddresses, SavedAddress } from '@/hooks/useSavedAddresses';
import { kenyaCounties } from '@/data/counties';
import { toast } from '@/hooks/use-toast';

const emptyForm = { label: 'Home', full_name: '', phone: '', county: '', city: '', address: '', landmarks: '', is_default: false };

const SavedAddresses = () => {
  const { addresses, loading, addAddress, updateAddress, deleteAddress } = useSavedAddresses();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const handleOpen = (addr?: SavedAddress) => {
    if (addr) {
      setEditingId(addr.id);
      setForm({ label: addr.label, full_name: addr.full_name, phone: addr.phone || '', county: addr.county, city: addr.city, address: addr.address, landmarks: addr.landmarks || '', is_default: addr.is_default });
    } else {
      setEditingId(null);
      setForm(emptyForm);
    }
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.full_name || !form.county || !form.city || !form.address) {
      toast({ title: 'Missing fields', description: 'Please fill in all required fields.', variant: 'destructive' });
      return;
    }
    try {
      if (editingId) {
        await updateAddress(editingId, form);
        toast({ title: 'Address updated' });
      } else {
        await addAddress(form);
        toast({ title: 'Address saved' });
      }
      setIsDialogOpen(false);
    } catch {
      toast({ title: 'Error', description: 'Failed to save address.', variant: 'destructive' });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteAddress(id);
      toast({ title: 'Address deleted' });
    } catch {
      toast({ title: 'Error', description: 'Failed to delete address.', variant: 'destructive' });
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      await updateAddress(id, { is_default: true });
      toast({ title: 'Default address set' });
    } catch {
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" /> Saved Addresses
          </CardTitle>
          <Button size="sm" onClick={() => handleOpen()}>
            <Plus className="h-4 w-4 mr-1" /> Add Address
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-muted-foreground text-center py-8">Loading...</p>
          ) : addresses.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <MapPin className="h-12 w-12 mx-auto mb-3 opacity-40" />
              <p>No saved addresses yet</p>
              <Button className="mt-3" size="sm" onClick={() => handleOpen()}>Add your first address</Button>
            </div>
          ) : (
            <div className="grid gap-3">
              {addresses.map(addr => (
                <div key={addr.id} className="border rounded-xl p-4 flex justify-between items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-sm">{addr.label}</span>
                      {addr.is_default && <Badge variant="secondary" className="text-[10px]">Default</Badge>}
                    </div>
                    <p className="text-sm font-medium">{addr.full_name}</p>
                    <p className="text-sm text-muted-foreground">{addr.address}, {addr.city}</p>
                    <p className="text-sm text-muted-foreground">{addr.county}</p>
                    {addr.phone && <p className="text-xs text-muted-foreground mt-1">{addr.phone}</p>}
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    {!addr.is_default && (
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleSetDefault(addr.id)} title="Set as default">
                        <Star className="h-3.5 w-3.5" />
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleOpen(addr)}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(addr.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Address' : 'Add New Address'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Label</Label>
                <Select value={form.label} onValueChange={v => setForm(f => ({ ...f, label: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Home">Home</SelectItem>
                    <SelectItem value="Work">Work</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Full Name *</Label>
                <Input value={form.full_name} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))} />
              </div>
            </div>
            <div>
              <Label>Phone</Label>
              <Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+254..." />
            </div>
            <div>
              <Label>County *</Label>
              <Select value={form.county} onValueChange={v => setForm(f => ({ ...f, county: v }))}>
                <SelectTrigger><SelectValue placeholder="Select county" /></SelectTrigger>
                <SelectContent>
                  {kenyaCounties.map(c => <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>City/Town *</Label>
              <Input value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} />
            </div>
            <div>
              <Label>Street Address *</Label>
              <Input value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />
            </div>
            <div>
              <Label>Landmarks</Label>
              <Input value={form.landmarks} onChange={e => setForm(f => ({ ...f, landmarks: e.target.value }))} placeholder="Near..." />
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="is_default" checked={form.is_default} onChange={e => setForm(f => ({ ...f, is_default: e.target.checked }))} className="rounded" />
              <Label htmlFor="is_default" className="text-sm cursor-pointer">Set as default address</Label>
            </div>
            <Button className="w-full" onClick={handleSave}>{editingId ? 'Update Address' : 'Save Address'}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default SavedAddresses;
