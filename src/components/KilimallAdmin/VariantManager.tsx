import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from '@/hooks/use-toast';
import { Plus, Trash2, Loader2, Copy, Layers } from 'lucide-react';

interface VariantRow {
  id?: string;
  name: string;
  value: string;
  sku: string;
  price: string;
  cost: string;
  stock_quantity: string;
  is_default: boolean;
  is_active: boolean;
  attributes: Record<string, string>;
}

const EMPTY_VARIANT: VariantRow = {
  name: '', value: '', sku: '', price: '', cost: '0',
  stock_quantity: '0', is_default: false, is_active: true, attributes: {},
};

interface Props {
  productId: string;
  basePrice: number;
  onVariantsChanged?: () => void;
}

const VariantManager: React.FC<Props> = ({ productId, basePrice, onVariantsChanged }) => {
  const [variants, setVariants] = useState<VariantRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Attribute builder state
  const [attrKey, setAttrKey] = useState('');
  const [attrValues, setAttrValues] = useState('');

  useEffect(() => {
    fetchVariants();
  }, [productId]);

  const fetchVariants = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('product_variants')
      .select('*')
      .eq('product_id', productId)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: true });

    if (!error && data) {
      setVariants(data.map(v => ({
        id: v.id,
        name: v.name,
        value: v.value,
        sku: v.sku || '',
        price: (v.price ?? 0).toString(),
        cost: (v.cost ?? 0).toString(),
        stock_quantity: (v.stock_quantity ?? 0).toString(),
        is_default: v.is_default ?? false,
        is_active: v.is_active ?? true,
        attributes: (v.attributes as Record<string, string>) || {},
      })));
    }
    setLoading(false);
  };

  const addVariant = () => {
    setVariants(prev => [...prev, { ...EMPTY_VARIANT, price: basePrice.toString() }]);
  };

  const removeVariant = async (index: number) => {
    const v = variants[index];
    if (v.id) {
      await supabase.from('product_variants').delete().eq('id', v.id);
      toast({ title: 'Variant deleted' });
    }
    setVariants(prev => prev.filter((_, i) => i !== index));
    onVariantsChanged?.();
  };

  const updateVariant = (index: number, field: keyof VariantRow, value: any) => {
    setVariants(prev => prev.map((v, i) => {
      if (i !== index) return v;
      if (field === 'is_default' && value === true) {
        // Only one default
        return { ...v, is_default: true };
      }
      return { ...v, [field]: value };
    }));
    // If setting default, unset others
    if (field === 'is_default' && value === true) {
      setVariants(prev => prev.map((v, i) => i === index ? v : { ...v, is_default: false }));
    }
  };

  const updateAttribute = (index: number, key: string, value: string) => {
    setVariants(prev => prev.map((v, i) =>
      i === index ? { ...v, attributes: { ...v.attributes, [key]: value } } : v
    ));
  };

  const removeAttribute = (index: number, key: string) => {
    setVariants(prev => prev.map((v, i) => {
      if (i !== index) return v;
      const { [key]: _, ...rest } = v.attributes;
      return { ...v, attributes: rest };
    }));
  };

  // Bulk generate variants from attribute matrix
  const generateFromMatrix = () => {
    if (!attrKey.trim() || !attrValues.trim()) {
      toast({ title: 'Enter attribute name and values', variant: 'destructive' });
      return;
    }
    const key = attrKey.trim();
    const values = attrValues.split(',').map(v => v.trim()).filter(Boolean);
    if (values.length === 0) return;

    const newVariants: VariantRow[] = values.map((val, i) => ({
      ...EMPTY_VARIANT,
      name: key,
      value: val,
      price: basePrice.toString(),
      is_default: variants.length === 0 && i === 0,
      attributes: { [key]: val },
    }));

    setVariants(prev => [...prev, ...newVariants]);
    setAttrKey('');
    setAttrValues('');
    toast({ title: `${values.length} variants generated` });
  };

  const saveAll = async () => {
    setSaving(true);
    try {
      for (const v of variants) {
        const payload = {
          product_id: productId,
          name: v.name || 'Default',
          value: v.value || '-',
          sku: v.sku || null,
          price: parseFloat(v.price) || 0,
          cost: parseFloat(v.cost) || 0,
          stock_quantity: parseInt(v.stock_quantity) || 0,
          is_default: v.is_default,
          is_active: v.is_active,
          attributes: v.attributes,
        };
        if (v.id) {
          const { error } = await supabase.from('product_variants').update(payload).eq('id', v.id);
          if (error) throw error;
        } else {
          const { error } = await supabase.from('product_variants').insert(payload);
          if (error) throw error;
        }
      }
      toast({ title: 'All variants saved!' });
      await fetchVariants();
      onVariantsChanged?.();
    } catch (err: any) {
      toast({ title: 'Error saving variants', description: err.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
        <Loader2 className="w-4 h-4 animate-spin" /> Loading variants...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold flex items-center gap-2">
          <Layers className="w-4 h-4" />
          Product Variants ({variants.length})
        </h3>
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" onClick={addVariant}>
            <Plus className="w-3 h-3 mr-1" /> Add Variant
          </Button>
          <Button type="button" size="sm" onClick={saveAll} disabled={saving}>
            {saving ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : null}
            Save Variants
          </Button>
        </div>
      </div>

      {/* Bulk Generator */}
      <div className="bg-muted/30 rounded-lg p-3 border border-border/30 space-y-2">
        <p className="text-xs font-semibold text-muted-foreground">Quick Generate — Variant Matrix</p>
        <div className="flex gap-2 items-end flex-wrap">
          <div className="space-y-1 flex-1 min-w-[120px]">
            <Label className="text-xs">Attribute (e.g. Color, RAM)</Label>
            <Input value={attrKey} onChange={e => setAttrKey(e.target.value)} placeholder="Color" className="h-8 text-sm" />
          </div>
          <div className="space-y-1 flex-[2] min-w-[200px]">
            <Label className="text-xs">Values (comma-separated)</Label>
            <Input value={attrValues} onChange={e => setAttrValues(e.target.value)} placeholder="Black, White, Blue" className="h-8 text-sm" />
          </div>
          <Button type="button" variant="secondary" size="sm" onClick={generateFromMatrix} className="h-8">
            <Copy className="w-3 h-3 mr-1" /> Generate
          </Button>
        </div>
      </div>

      {variants.length > 0 && (
        <div className="border rounded-lg overflow-auto max-h-[400px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-xs w-20">Default</TableHead>
                <TableHead className="text-xs">Name</TableHead>
                <TableHead className="text-xs">Value</TableHead>
                <TableHead className="text-xs">SKU</TableHead>
                <TableHead className="text-xs">Price</TableHead>
                <TableHead className="text-xs">Cost</TableHead>
                <TableHead className="text-xs">Stock</TableHead>
                <TableHead className="text-xs">Attributes</TableHead>
                <TableHead className="text-xs w-16">Active</TableHead>
                <TableHead className="text-xs w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {variants.map((v, i) => (
                <TableRow key={v.id || `new-${i}`}>
                  <TableCell>
                    <Switch checked={v.is_default} onCheckedChange={val => updateVariant(i, 'is_default', val)} />
                  </TableCell>
                  <TableCell>
                    <Input value={v.name} onChange={e => updateVariant(i, 'name', e.target.value)} className="h-7 text-xs w-20" placeholder="Color" />
                  </TableCell>
                  <TableCell>
                    <Input value={v.value} onChange={e => updateVariant(i, 'value', e.target.value)} className="h-7 text-xs w-20" placeholder="Black" />
                  </TableCell>
                  <TableCell>
                    <Input value={v.sku} onChange={e => updateVariant(i, 'sku', e.target.value)} className="h-7 text-xs w-24" placeholder="SKU-001" />
                  </TableCell>
                  <TableCell>
                    <Input type="number" value={v.price} onChange={e => updateVariant(i, 'price', e.target.value)} className="h-7 text-xs w-20" />
                  </TableCell>
                  <TableCell>
                    <Input type="number" value={v.cost} onChange={e => updateVariant(i, 'cost', e.target.value)} className="h-7 text-xs w-20" />
                  </TableCell>
                  <TableCell>
                    <Input type="number" value={v.stock_quantity} onChange={e => updateVariant(i, 'stock_quantity', e.target.value)} className="h-7 text-xs w-16" />
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {Object.entries(v.attributes).map(([k, val]) => (
                        <Badge key={k} variant="secondary" className="text-[10px] cursor-pointer" onClick={() => removeAttribute(i, k)}>
                          {k}: {val} ✕
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Switch checked={v.is_active} onCheckedChange={val => updateVariant(i, 'is_active', val)} />
                  </TableCell>
                  <TableCell>
                    <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => removeVariant(i)}>
                      <Trash2 className="w-3 h-3 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {variants.length === 0 && (
        <p className="text-xs text-muted-foreground text-center py-4">
          No variants yet. Add individual variants or use the matrix generator above.
        </p>
      )}
    </div>
  );
};

export default VariantManager;
