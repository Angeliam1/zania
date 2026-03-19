import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { Plus, Trash2, Loader2, Copy, Layers, Save } from 'lucide-react';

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

const COMMON_ATTRIBUTES = ['Color', 'RAM', 'Storage', 'Size', 'Material', 'Weight', 'Capacity'];

interface Props {
  productId: string;
  basePrice: number;
  onVariantsChanged?: () => void;
}

const VariantManager: React.FC<Props> = ({ productId, basePrice, onVariantsChanged }) => {
  const [variants, setVariants] = useState<VariantRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [attrKey, setAttrKey] = useState('Color');
  const [attrValues, setAttrValues] = useState('');

  useEffect(() => { fetchVariants(); }, [productId]);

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
        id: v.id, name: v.name, value: v.value,
        sku: v.sku || '', price: (v.price ?? 0).toString(),
        cost: (v.cost ?? 0).toString(), stock_quantity: (v.stock_quantity ?? 0).toString(),
        is_default: v.is_default ?? false, is_active: v.is_active ?? true,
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
      if (i !== index) return field === 'is_default' && value === true ? { ...v, is_default: false } : v;
      return { ...v, [field]: value };
    }));
  };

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
      name: key, value: val, price: basePrice.toString(),
      is_default: variants.length === 0 && i === 0,
      attributes: { [key]: val },
    }));

    setVariants(prev => [...prev, ...newVariants]);
    setAttrValues('');
    toast({ title: `${values.length} variants generated for ${key}` });
  };

  const saveAll = async () => {
    setSaving(true);
    try {
      for (const v of variants) {
        const payload = {
          product_id: productId,
          name: v.name || 'Default', value: v.value || '-',
          sku: v.sku || null, price: parseFloat(v.price) || 0,
          cost: parseFloat(v.cost) || 0, stock_quantity: parseInt(v.stock_quantity) || 0,
          is_default: v.is_default, is_active: v.is_active,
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
    } finally { setSaving(false); }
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
            <Plus className="w-3 h-3 mr-1" /> Add
          </Button>
          {variants.length > 0 && (
            <Button type="button" size="sm" onClick={saveAll} disabled={saving}>
              {saving ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <Save className="w-3 h-3 mr-1" />}
              Save All
            </Button>
          )}
        </div>
      </div>

      {/* Quick Generate */}
      <Card className="bg-muted/30 border-border/30">
        <CardContent className="p-3 space-y-2">
          <p className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
            <Copy className="w-3 h-3" /> Quick Generate — Variant Matrix
          </p>
          <div className="flex gap-2 items-end flex-wrap">
            <div className="space-y-1 min-w-[100px]">
              <Label className="text-xs">Attribute</Label>
              <Select value={attrKey} onValueChange={setAttrKey}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {COMMON_ATTRIBUTES.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1 flex-1 min-w-[160px]">
              <Label className="text-xs">Values (comma-separated)</Label>
              <Input value={attrValues} onChange={e => setAttrValues(e.target.value)} placeholder="Black, White, Blue" className="h-8 text-xs" />
            </div>
            <Button type="button" variant="secondary" size="sm" onClick={generateFromMatrix} className="h-8">
              Generate
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Variant Cards (mobile-friendly) */}
      {variants.length > 0 && (
        <div className="space-y-2">
          {variants.map((v, i) => (
            <Card key={v.id || `new-${i}`} className={`border ${v.is_default ? 'border-primary/50 bg-primary/5' : 'border-border/40'}`}>
              <CardContent className="p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {v.is_default && <Badge className="text-[10px] h-5">Default</Badge>}
                    <span className="text-xs font-medium text-muted-foreground">
                      {v.name && v.value ? `${v.name}: ${v.value}` : `Variant ${i + 1}`}
                    </span>
                    {!v.is_active && <Badge variant="secondary" className="text-[10px] h-5">Inactive</Badge>}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button type="button" variant="ghost" size="sm" className="h-7 px-2 text-[10px]"
                      onClick={() => updateVariant(i, 'is_default', !v.is_default)}
                    >
                      {v.is_default ? '★' : '☆'}
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => removeVariant(i)}>
                      <Trash2 className="w-3 h-3 text-destructive" />
                    </Button>
                  </div>
                </div>

                {/* Attribute + Value row */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label className="text-[10px] text-muted-foreground">Attribute</Label>
                    <Select value={v.name} onValueChange={val => {
                      updateVariant(i, 'name', val);
                      if (v.value) {
                        setVariants(prev => prev.map((vr, vi) => vi === i ? { ...vr, attributes: { [val]: vr.value } } : vr));
                      }
                    }}>
                      <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>
                        {COMMON_ATTRIBUTES.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[10px] text-muted-foreground">Value</Label>
                    <Input value={v.value} onChange={e => {
                      updateVariant(i, 'value', e.target.value);
                      if (v.name) {
                        setVariants(prev => prev.map((vr, vi) => vi === i ? { ...vr, attributes: { [vr.name]: e.target.value } } : vr));
                      }
                    }} className="h-8 text-xs" placeholder="e.g. Black, 4GB, 128GB" />
                  </div>
                </div>

                {/* Price, Cost, Stock, SKU */}
                <div className="grid grid-cols-4 gap-2">
                  <div className="space-y-1">
                    <Label className="text-[10px] text-muted-foreground">Price</Label>
                    <Input type="number" value={v.price} onChange={e => updateVariant(i, 'price', e.target.value)} className="h-8 text-xs" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[10px] text-muted-foreground">Cost</Label>
                    <Input type="number" value={v.cost} onChange={e => updateVariant(i, 'cost', e.target.value)} className="h-8 text-xs" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[10px] text-muted-foreground">Stock</Label>
                    <Input type="number" value={v.stock_quantity} onChange={e => updateVariant(i, 'stock_quantity', e.target.value)} className="h-8 text-xs" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[10px] text-muted-foreground">SKU</Label>
                    <Input value={v.sku} onChange={e => updateVariant(i, 'sku', e.target.value)} className="h-8 text-xs" placeholder="SKU" />
                  </div>
                </div>

                {/* Active toggle */}
                <div className="flex items-center gap-2 pt-1">
                  <Switch checked={v.is_active} onCheckedChange={val => updateVariant(i, 'is_active', val)} />
                  <Label className="text-xs text-muted-foreground">Active</Label>
                </div>

                {/* Attributes display */}
                {Object.keys(v.attributes).length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {Object.entries(v.attributes).map(([k, val]) => (
                      <Badge key={k} variant="secondary" className="text-[10px]">{k}: {val}</Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {variants.length === 0 && (
        <div className="text-center py-6 border-2 border-dashed border-border/40 rounded-lg">
          <Layers className="w-8 h-8 mx-auto mb-2 text-muted-foreground/30" />
          <p className="text-xs text-muted-foreground mb-2">No variants yet</p>
          <p className="text-[10px] text-muted-foreground mb-3">Use the generator above or add variants manually</p>
          <Button type="button" variant="outline" size="sm" onClick={addVariant}>
            <Plus className="w-3 h-3 mr-1" /> Add First Variant
          </Button>
        </div>
      )}
    </div>
  );
};

export default VariantManager;
