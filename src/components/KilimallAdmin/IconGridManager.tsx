import React from 'react';
import { useAdminIconGrid } from '@/hooks/useIconGrid';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Grid3X3 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

const IconGridManager = () => {
  const { items, updateItem } = useAdminIconGrid();

  const handleUpdate = async (id: string, field: string, value: string) => {
    try { await updateItem(id, { [field]: value }); toast({ title: 'Updated' }); } 
    catch { toast({ title: 'Error', variant: 'destructive' }); }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold flex items-center gap-2"><Grid3X3 className="w-6 h-6" />Icon Grid Manager</h1>
      <div className="grid gap-4">
        {items.map(item => (
          <Card key={item.id}>
            <CardContent className="p-4 grid grid-cols-2 md:grid-cols-4 gap-4">
              <Input defaultValue={item.label} placeholder="Label" onBlur={e => handleUpdate(item.id, 'label', e.target.value)} />
              <Input defaultValue={item.icon_name || ''} placeholder="Icon Name" onBlur={e => handleUpdate(item.id, 'icon_name', e.target.value)} />
              <Input defaultValue={item.icon_color || ''} placeholder="Icon Color" onBlur={e => handleUpdate(item.id, 'icon_color', e.target.value)} />
              <Input defaultValue={item.link_url || ''} placeholder="Link URL" onBlur={e => handleUpdate(item.id, 'link_url', e.target.value)} />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default IconGridManager;
