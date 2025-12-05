import React, { useState } from 'react';
import { useAdminFlashSales } from '@/hooks/useFlashSales';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Zap, Plus, Trash2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

const FlashSaleManager = () => {
  const { flashSales, loading, updateFlashSale, createFlashSale, refetch } = useAdminFlashSales();
  const { products, refetch: refetchProducts } = useDatabaseProducts();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isProductsOpen, setIsProductsOpen] = useState(false);
  const [newSale, setNewSale] = useState({ title: 'Flash Sale', end_time: '' });

  const flashSaleProducts = products.filter(p => (p as any).is_flash_sale);

  const handleUpdate = async (id: string, updates: any) => {
    try {
      await updateFlashSale(id, updates);
      toast({ title: 'Flash sale updated' });
    } catch {
      toast({ title: 'Error updating', variant: 'destructive' });
    }
  };

  const handleCreate = async () => {
    if (!newSale.end_time) {
      toast({ title: 'Please set an end time', variant: 'destructive' });
      return;
    }
    try {
      await createFlashSale({
        title: newSale.title,
        end_time: new Date(newSale.end_time).toISOString()
      });
      setNewSale({ title: 'Flash Sale', end_time: '' });
      setIsAddOpen(false);
      toast({ title: 'Flash sale created' });
    } catch {
      toast({ title: 'Error creating flash sale', variant: 'destructive' });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this flash sale?')) return;
    try {
      await supabase.from('flash_sales').delete().eq('id', id);
      refetch();
      toast({ title: 'Flash sale deleted' });
    } catch {
      toast({ title: 'Error deleting', variant: 'destructive' });
    }
  };

  const toggleProductFlashSale = async (productId: string, isFlashSale: boolean) => {
    try {
      await supabase
        .from('products')
        .update({ is_flash_sale: isFlashSale })
        .eq('id', productId);
      refetchProducts();
      toast({ title: isFlashSale ? 'Added to flash sale' : 'Removed from flash sale' });
    } catch {
      toast({ title: 'Error updating product', variant: 'destructive' });
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading flash sales...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Zap className="w-6 h-6 text-yellow-500" />
            Flash Sale Manager
          </h1>
          <p className="text-muted-foreground">Set countdown timer and manage flash sale products</p>
        </div>
        
        <div className="flex gap-2">
          <Dialog open={isProductsOpen} onOpenChange={setIsProductsOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                Manage Products ({flashSaleProducts.length})
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh]">
              <DialogHeader>
                <DialogTitle>Flash Sale Products</DialogTitle>
              </DialogHeader>
              <ScrollArea className="h-[60vh] pr-4">
                <div className="space-y-2">
                  {products.map(product => (
                    <div key={product.id} className="flex items-center gap-3 p-3 border rounded-lg">
                      <Checkbox
                        checked={(product as any).is_flash_sale || false}
                        onCheckedChange={(checked) => toggleProductFlashSale(product.id, checked as boolean)}
                      />
                      <img 
                        src={product.image_url || '/placeholder.svg'} 
                        alt={product.name}
                        className="w-12 h-12 object-cover rounded"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{product.name}</p>
                        <p className="text-sm text-muted-foreground">KSh {product.price.toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </DialogContent>
          </Dialog>

          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                New Flash Sale
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Flash Sale</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input
                    value={newSale.title}
                    onChange={e => setNewSale({ ...newSale, title: e.target.value })}
                    placeholder="Flash Sale"
                  />
                </div>
                <div className="space-y-2">
                  <Label>End Time</Label>
                  <Input
                    type="datetime-local"
                    value={newSale.end_time}
                    onChange={e => setNewSale({ ...newSale, end_time: e.target.value })}
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setIsAddOpen(false)}>Cancel</Button>
                  <Button onClick={handleCreate}>Create</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {flashSales.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No flash sales configured. Create one to get started.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {flashSales.map(sale => (
            <Card key={sale.id} className={sale.is_active ? 'border-yellow-500' : ''}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    {sale.is_active && <Zap className="w-5 h-5 text-yellow-500" />}
                    {sale.title || 'Flash Sale'}
                  </CardTitle>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    className="text-destructive hover:text-destructive"
                    onClick={() => handleDelete(sale.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium">Active:</span>
                  <Switch
                    checked={sale.is_active || false}
                    onCheckedChange={checked => handleUpdate(sale.id, { is_active: checked })}
                  />
                  {sale.is_active && (
                    <span className="text-sm text-green-600 font-medium">Live on homepage</span>
                  )}
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Title</Label>
                    <Input
                      defaultValue={sale.title || ''}
                      onBlur={e => handleUpdate(sale.id, { title: e.target.value })}
                      placeholder="Flash Sale"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>End Time</Label>
                    <Input
                      type="datetime-local"
                      defaultValue={sale.end_time?.slice(0, 16)}
                      onChange={e => handleUpdate(sale.id, { end_time: new Date(e.target.value).toISOString() })}
                    />
                  </div>
                </div>

                {sale.end_time && (
                  <div className="bg-muted p-3 rounded-lg">
                    <p className="text-sm text-muted-foreground">
                      Countdown ends: {new Date(sale.end_time).toLocaleString()}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {flashSaleProducts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Products in Flash Sale ({flashSaleProducts.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {flashSaleProducts.slice(0, 12).map(product => (
                <div key={product.id} className="text-center">
                  <img
                    src={product.image_url || '/placeholder.svg'}
                    alt={product.name}
                    className="w-full aspect-square object-cover rounded-lg"
                  />
                  <p className="text-xs mt-1 truncate">{product.name}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default FlashSaleManager;
