import React, { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { Loader2, Plus, Trash2, Sparkles } from 'lucide-react';
import VendorImageUpload, { UploadedImage } from './VendorImageUpload';
import { useAIProductAutofill } from '@/hooks/useAIProductAutofill';

interface VendorProductFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vendorId: string;
  product?: any;
  onSaved: () => void;
}

interface VariantRow {
  name: string;
  value: string;
  price: number;
  stock_quantity: number;
  sku: string;
}

const VendorProductForm: React.FC<VendorProductFormProps> = ({ open, onOpenChange, vendorId, product, onSaved }) => {
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [form, setForm] = useState({
    name: '', description: '', price: 0, original_price: 0,
    stock_quantity: 0, category_id: '', brand: '', sku: '',
  });
  const [variants, setVariants] = useState<VariantRow[]>([]);
  const [images, setImages] = useState<UploadedImage[]>([]);
  const imageUploadRef = useRef<any>(null);
  const { generateProductData, isGenerating } = useAIProductAutofill();

  useEffect(() => {
    supabase.from('categories').select('id, name').order('name').then(({ data }) => {
      if (data) setCategories(data);
    });
  }, []);

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name || '', description: product.description || '',
        price: product.price || 0, original_price: product.original_price || 0,
        stock_quantity: product.stock_quantity || 0, category_id: product.category_id || '',
        brand: product.brand || '', sku: product.sku || '',
      });
      // Load existing images
      if (product.product_images?.length) {
        setImages(product.product_images.map((img: any) => ({
          url: img.image_url, storagePath: img.image_path,
          isPrimary: img.is_primary || false,
        })));
      }
    } else {
      setForm({ name: '', description: '', price: 0, original_price: 0, stock_quantity: 0, category_id: '', brand: '', sku: '' });
      setVariants([]);
      setImages([]);
    }
  }, [product, open]);

  const handleAIAutofill = async () => {
    const categoryName = categories.find(c => c.id === form.category_id)?.name;
    const data = await generateProductData(form.name, categoryName);
    if (data) {
      setForm(f => ({
        ...f,
        description: data.description || f.description,
        price: data.suggested_price || f.price,
        original_price: data.suggested_old_price || f.original_price,
        brand: data.brand || f.brand,
      }));
    }
  };

  const addVariant = () => {
    setVariants(prev => [...prev, { name: 'Color', value: '', price: form.price, stock_quantity: 0, sku: '' }]);
  };

  const updateVariant = (index: number, field: string, value: any) => {
    setVariants(prev => prev.map((v, i) => i === index ? { ...v, [field]: value } : v));
  };

  const removeVariant = (index: number) => {
    setVariants(prev => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast({ title: 'Product name required', variant: 'destructive' });
      return;
    }
    setSaving(true);

    try {
      // Step 1: Upload images FIRST (before product insert)
      const uploadedImages: { url: string; path: string; isPrimary: boolean }[] = [];

      const pendingFiles = images.filter(i => i.file);
      for (const img of pendingFiles) {
        if (!img.file) continue;
        const ext = img.file.name.split('.').pop() || 'jpg';
        const path = `products/${vendorId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

        const { data: uploadData, error: uploadErr } = await supabase.storage
          .from('product-images').upload(path, img.file, { cacheControl: '3600' });

        if (uploadErr) {
          console.error('SUPABASE ERROR:', uploadErr);
          toast({ title: 'Image upload failed', description: uploadErr.message, variant: 'destructive' });
          throw new Error('Image upload failed');
        }

        const { data: urlData } = supabase.storage.from('product-images').getPublicUrl(uploadData.path);
        uploadedImages.push({ url: urlData.publicUrl, path: uploadData.path, isPrimary: img.isPrimary });
      }

      // Existing images (already uploaded)
      const existingImages = images.filter(i => !i.file);

      // Determine primary image URL
      const allImages = [...existingImages.map(i => ({ url: i.url, path: i.storagePath || '', isPrimary: i.isPrimary })), ...uploadedImages];
      const primaryImage = allImages.find(i => i.isPrimary)?.url || allImages[0]?.url || null;

      // Step 2: Insert/update product
      const productData = {
        name: form.name, description: form.description,
        price: form.price, original_price: form.original_price || null,
        stock_quantity: form.stock_quantity, category_id: form.category_id || null,
        brand: form.brand, sku: form.sku,
        image_url: primaryImage, vendor_id: vendorId, is_active: true,
      };

      let productId = product?.id;

      if (product) {
        const { error } = await supabase.from('products').update(productData).eq('id', product.id);
        if (error) {
          console.error('SUPABASE ERROR:', error);
          throw error;
        }
      } else {
        const { data, error } = await supabase.from('products').insert(productData).select('id').single();
        if (error) {
          console.error('SUPABASE ERROR:', error);
          throw error;
        }
        productId = data.id;
      }

      // Step 3: Link uploaded images to product_images table
      if (productId && uploadedImages.length > 0) {
        for (let i = 0; i < uploadedImages.length; i++) {
          const img = uploadedImages[i];
          const { error: imgError } = await supabase.from('product_images').insert({
            product_id: productId, image_url: img.url,
            image_path: img.path, display_order: i,
            is_primary: img.isPrimary,
          });
          if (imgError) console.error('SUPABASE ERROR (product_images):', imgError);
        }
      }

      // Step 4: Save variants
      if (variants.length > 0 && productId && !product) {
        const variantRows = variants.map((v, i) => ({
          product_id: productId, name: v.name, value: v.value,
          price: v.price, stock_quantity: v.stock_quantity,
          sku: v.sku || `${form.sku}-${i + 1}`,
          attributes: { [v.name]: v.value },
          is_default: i === 0, is_active: true,
        }));
        const { error: varError } = await supabase.from('product_variants').insert(variantRows);
        if (varError) console.error('SUPABASE ERROR (variants):', varError);
      }

      // Step 5: Reset state and close
      setForm({ name: '', description: '', price: 0, original_price: 0, stock_quantity: 0, category_id: '', brand: '', sku: '' });
      setVariants([]);
      setImages([]);
      
      toast({ title: product ? 'Product updated' : 'Product created successfully', description: product ? 'Changes saved.' : 'Your product has been listed.' });
      onOpenChange(false);
      onSaved();
    } catch (err: any) {
      console.error('SUPABASE ERROR:', err);
      toast({ title: 'Error saving product', description: err.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{product ? 'Edit Product' : 'Add New Product'}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {/* Name + AI */}
          <div>
            <Label>Product Name *</Label>
            <div className="flex gap-2 mt-1">
              <Input
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Samsung Galaxy A15"
                className="flex-1"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAIAutofill}
                disabled={isGenerating || form.name.length < 2}
                className="shrink-0"
                title="AI auto-fill description, price, and specs"
              >
                {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          <div>
            <Label>Description</Label>
            <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Product description..." className="mt-1" rows={3} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Price (KSh) *</Label>
              <Input type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: Number(e.target.value) }))} className="mt-1" />
            </div>
            <div>
              <Label>Original Price</Label>
              <Input type="number" value={form.original_price} onChange={e => setForm(f => ({ ...f, original_price: Number(e.target.value) }))} className="mt-1" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Stock</Label>
              <Input type="number" value={form.stock_quantity} onChange={e => setForm(f => ({ ...f, stock_quantity: Number(e.target.value) }))} className="mt-1" />
            </div>
            <div>
              <Label>SKU</Label>
              <Input value={form.sku} onChange={e => setForm(f => ({ ...f, sku: e.target.value }))} className="mt-1" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Brand</Label>
              <Input value={form.brand} onChange={e => setForm(f => ({ ...f, brand: e.target.value }))} placeholder="e.g. Samsung" className="mt-1" />
            </div>
            <div>
              <Label>Category</Label>
              <Select value={form.category_id} onValueChange={v => setForm(f => ({ ...f, category_id: v }))}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  {categories.map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Image Upload */}
          <div className="border-t border-border pt-4">
            <VendorImageUpload
              productId={product?.id}
              images={images}
              onImagesChange={setImages}
              maxImages={8}
            />
          </div>

          {/* Variants */}
          {!product && (
            <div className="border-t border-border pt-4">
              <div className="flex items-center justify-between mb-3">
                <Label className="text-sm font-bold">Variants</Label>
                <Button type="button" variant="outline" size="sm" onClick={addVariant}>
                  <Plus className="w-3 h-3 mr-1" /> Add
                </Button>
              </div>
              {variants.map((v, i) => (
                <div key={i} className="bg-muted/30 rounded-lg p-3 mb-2 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-muted-foreground">Variant {i + 1}</span>
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => removeVariant(i)}>
                      <Trash2 className="w-3 h-3 text-destructive" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label className="text-xs">Attribute</Label>
                      <Select value={v.name} onValueChange={val => updateVariant(i, 'name', val)}>
                        <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {['Color', 'RAM', 'Storage', 'Size'].map(attr => (
                            <SelectItem key={attr} value={attr}>{attr}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs">Value</Label>
                      <Input className="h-8 text-xs" value={v.value} onChange={e => updateVariant(i, 'value', e.target.value)} placeholder="e.g. Black" />
                    </div>
                    <div>
                      <Label className="text-xs">Price</Label>
                      <Input className="h-8 text-xs" type="number" value={v.price} onChange={e => updateVariant(i, 'price', Number(e.target.value))} />
                    </div>
                    <div>
                      <Label className="text-xs">Stock</Label>
                      <Input className="h-8 text-xs" type="number" value={v.stock_quantity} onChange={e => updateVariant(i, 'stock_quantity', Number(e.target.value))} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <Button onClick={handleSave} disabled={saving} className="w-full h-11 rounded-xl font-bold">
            {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</> : (product ? 'Update Product' : 'Create Product')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default VendorProductForm;
