import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Pencil, Trash2, X, Loader2, MapPin } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useSavedAddresses } from '@/hooks/useSavedAddresses';
import { kenyaCounties } from '@/data/counties';
import { toast } from '@/hooks/use-toast';

interface OrderEditorProps {
  order: any;
  onUpdated: () => void;
}

const OrderEditor: React.FC<OrderEditorProps> = ({ order, onUpdated }) => {
  const isPending = order.status === 'pending';
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [editingItems, setEditingItems] = useState<any[] | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const { addresses } = useSavedAddresses();
  const [addressForm, setAddressForm] = useState({
    county: order.shipping_info?.county || '',
    city: order.shipping_info?.city || '',
    address: order.shipping_info?.address || '',
    landmarks: order.shipping_info?.landmarks || '',
  });

  if (!isPending) return null;

  const items: any[] = editingItems || (Array.isArray(order.order_items) ? order.order_items : []);

  const handleQuantityChange = (index: number, newQty: number) => {
    if (newQty < 1) return;
    const updated = [...items];
    updated[index] = { ...updated[index], quantity: newQty };
    setEditingItems(updated);
  };

  const handleRemoveItem = (index: number) => {
    const updated = items.filter((_: any, i: number) => i !== index);
    setEditingItems(updated);
  };

  const handleSaveItems = async () => {
    if (!editingItems) return;
    if (editingItems.length === 0) {
      toast({ title: 'Cannot remove all items', description: 'Cancel the order instead.', variant: 'destructive' });
      return;
    }
    setIsSaving(true);
    try {
      // Update order_items quantities individually
      for (const item of editingItems) {
        if (item.id) {
          await supabase.from('order_items').update({ quantity: item.quantity, line_total: (item.price || 0) * item.quantity }).eq('id', item.id);
        }
      }
      const newSubtotal = editingItems.reduce((sum: number, item: any) => sum + (item.price || 0) * item.quantity, 0);
      const { error } = await supabase.from('orders').update({
        subtotal: newSubtotal,
        total_amount: newSubtotal + (order.delivery_fee || 0),
      }).eq('id', order.id);
      if (error) throw error;
      toast({ title: 'Order updated' });
      setEditingItems(null);
      onUpdated();
    } catch {
      toast({ title: 'Failed to update order', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveAddress = async () => {
    setIsSaving(true);
    try {
      const updatedShipping = { ...order.shipping_info, ...addressForm, location_locked: false };
      const { error } = await supabase.from('orders').update({ shipping_info: updatedShipping }).eq('id', order.id);
      if (error) throw error;
      toast({ title: 'Delivery address updated' });
      setIsEditingAddress(false);
      onUpdated();
    } catch {
      toast({ title: 'Failed to update address', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSelectSavedAddress = (addr: any) => {
    setAddressForm({ county: addr.county, city: addr.city, address: addr.address, landmarks: addr.landmarks || '' });
  };

  const handleCancelOrder = async () => {
    setIsSaving(true);
    try {
      const { error } = await supabase.from('orders').update({ status: 'cancelled' }).eq('id', order.id);
      if (error) throw error;
      toast({ title: 'Order cancelled' });
      onUpdated();
    } catch {
      toast({ title: 'Failed to cancel order', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card className="border-amber-200 bg-amber-50/50 dark:bg-amber-950/10 dark:border-amber-800">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2">
            <Pencil className="h-4 w-4" /> Edit Order
          </CardTitle>
          <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-300 text-[10px]">
            Editable while Pending
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Items editing */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Items</p>
          {items.map((item: any, idx: number) => (
            <div key={idx} className="flex items-center gap-3 bg-background rounded-lg p-2 border">
              <img src={item.product_image || '/placeholder.svg'} alt="" className="w-10 h-10 rounded object-cover" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate">{item.product_name}</p>
                <p className="text-xs text-muted-foreground">KSh {(item.price || 0).toLocaleString()}</p>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => handleQuantityChange(idx, item.quantity - 1)}>-</Button>
                <span className="text-xs font-bold w-6 text-center">{item.quantity}</span>
                <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => handleQuantityChange(idx, item.quantity + 1)}>+</Button>
              </div>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleRemoveItem(idx)}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
          {editingItems && (
            <div className="flex gap-2 pt-1">
              <Button size="sm" onClick={handleSaveItems} disabled={isSaving}>
                {isSaving ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : null}
                Save Changes
              </Button>
              <Button size="sm" variant="outline" onClick={() => setEditingItems(null)}>Cancel</Button>
            </div>
          )}
        </div>

        {/* Address editing */}
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => setIsEditingAddress(true)}>
            <MapPin className="h-3.5 w-3.5 mr-1" /> Change Address
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button size="sm" variant="destructive">
                <X className="h-3.5 w-3.5 mr-1" /> Cancel Order
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Cancel this order?</AlertDialogTitle>
                <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep Order</AlertDialogCancel>
                <AlertDialogAction onClick={handleCancelOrder}>Yes, Cancel</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardContent>

      {/* Address edit dialog */}
      <Dialog open={isEditingAddress} onOpenChange={setIsEditingAddress}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Change Delivery Address</DialogTitle>
          </DialogHeader>
          {addresses.length > 0 && (
            <div className="space-y-2 mb-4">
              <p className="text-xs font-semibold text-muted-foreground">Use saved address:</p>
              <div className="flex gap-2 flex-wrap">
                {addresses.map(a => (
                  <Button key={a.id} variant="outline" size="sm" className="text-xs" onClick={() => handleSelectSavedAddress(a)}>
                    {a.label} - {a.city}
                  </Button>
                ))}
              </div>
            </div>
          )}
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">County</label>
              <Select value={addressForm.county} onValueChange={v => setAddressForm(f => ({ ...f, county: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{kenyaCounties.map(c => <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium">City</label>
              <Input value={addressForm.city} onChange={e => setAddressForm(f => ({ ...f, city: e.target.value }))} />
            </div>
            <div>
              <label className="text-sm font-medium">Address</label>
              <Input value={addressForm.address} onChange={e => setAddressForm(f => ({ ...f, address: e.target.value }))} />
            </div>
            <div>
              <label className="text-sm font-medium">Landmarks</label>
              <Input value={addressForm.landmarks} onChange={e => setAddressForm(f => ({ ...f, landmarks: e.target.value }))} />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleSaveAddress} disabled={isSaving}>
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
              Save Address
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default OrderEditor;
