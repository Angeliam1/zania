import React, { useState } from 'react';
import { useAdminFlashSales } from '@/hooks/useFlashSales';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Zap } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

const FlashSaleManager = () => {
  const { flashSales, updateFlashSale, createFlashSale } = useAdminFlashSales();
  const [newEndTime, setNewEndTime] = useState('');

  const handleUpdate = async (id: string, updates: any) => {
    try { await updateFlashSale(id, updates); toast({ title: 'Updated' }); } 
    catch { toast({ title: 'Error', variant: 'destructive' }); }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold flex items-center gap-2"><Zap className="w-6 h-6 text-yellow-500" />Flash Sale Manager</h1>
      <p className="text-muted-foreground">Set the countdown timer end time. The frontend will sync in real-time.</p>
      {flashSales.map(sale => (
        <Card key={sale.id}>
          <CardHeader><CardTitle>{sale.title || 'Flash Sale'}</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-sm">Active:</span>
              <Switch checked={sale.is_active || false} onCheckedChange={checked => handleUpdate(sale.id, { is_active: checked })} />
            </div>
            <div>
              <label className="text-sm text-muted-foreground">End Time</label>
              <Input type="datetime-local" defaultValue={sale.end_time?.slice(0, 16)} onChange={e => handleUpdate(sale.id, { end_time: new Date(e.target.value).toISOString() })} />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default FlashSaleManager;
