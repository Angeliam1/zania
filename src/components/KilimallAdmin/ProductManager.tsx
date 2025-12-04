import React from 'react';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/hooks/use-toast';

const ProductManager = () => {
  const { products, refetch } = useDatabaseProducts();

  const handleUpdate = async (id: string, field: string, value: any) => {
    try {
      await supabase.from('products').update({ [field]: value }).eq('id', id);
      refetch();
      toast({ title: 'Product updated' });
    } catch { toast({ title: 'Error', variant: 'destructive' }); }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Product Manager</h1>
      <p className="text-muted-foreground">Edit stock, prices, and delivery badge text. Changes sync in real-time.</p>
      <div className="space-y-4">
        {products.slice(0, 20).map(product => (
          <Card key={product.id}>
            <CardContent className="p-4 flex items-center gap-4">
              <img src={product.image_url || '/placeholder.svg'} alt={product.name} className="w-16 h-16 object-contain rounded" />
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{product.name}</p>
                <p className="text-sm text-muted-foreground">Stock: {product.stock_quantity}</p>
              </div>
              <div className="flex items-center gap-4">
                <div>
                  <label className="text-xs text-muted-foreground">Price</label>
                  <Input type="number" className="w-24" defaultValue={product.price} onBlur={e => handleUpdate(product.id, 'price', Number(e.target.value))} />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">Stock</label>
                  <Input type="number" className="w-20" defaultValue={product.stock_quantity} onBlur={e => handleUpdate(product.id, 'stock_quantity', Number(e.target.value))} />
                </div>
                <div className="text-center">
                  <label className="text-xs text-muted-foreground">Flash Sale</label>
                  <Switch checked={(product as any).is_flash_sale || false} onCheckedChange={v => handleUpdate(product.id, 'is_flash_sale', v)} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default ProductManager;
