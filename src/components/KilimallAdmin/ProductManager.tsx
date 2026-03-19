import React, { useState, useCallback, useRef } from 'react';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { useCategories } from '@/hooks/useCategories';
import { useAIProductAutofill, useAIImageEnhance } from '@/hooks/useAIProductAutofill';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import { Plus, Edit, Trash2, Upload, Package, Loader2, X, Search, Sparkles, Wand2, ImagePlus } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import VariantManager from './VariantManager';

interface ProductImage {
  id?: string;
  file?: File;
  url: string;
  path?: string;
  displayOrder: number;
  isPrimary: boolean;
}

interface ProductFormData {
  name: string;
  description: string;
  price: string;
  old_price: string;
  cost: string;
  stock_quantity: string;
  min_stock_level: string;
  category_id: string;
  delivery_badge_text: string;
  is_flash_sale: boolean;
  brand: string;
  sku: string;
  warranty: string;
  weight: string;
  dimensions: string;
}

const MAX_IMAGES = 10;

interface ProductFormProps {
  formData: ProductFormData;
  setFormData: React.Dispatch<React.SetStateAction<ProductFormData>>;
  productImages: ProductImage[];
  setProductImages: React.Dispatch<React.SetStateAction<ProductImage[]>>;
  categories: any[] | undefined;
  isLoading: boolean;
  editingProduct: any;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
  onAIAutofill: () => void;
  isGeneratingAI: boolean;
  onAIEnhanceImage: (imageUrl: string, action: 'remove-background' | 'enhance' | 'studio') => void;
  isEnhancingImage: boolean;
}

const ProductForm = ({
  formData, setFormData, productImages, setProductImages,
  categories, isLoading, editingProduct, onSubmit, onCancel,
  onAIAutofill, isGeneratingAI, onAIEnhanceImage, isEnhancingImage
}: ProductFormProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const remaining = MAX_IMAGES - productImages.length;
    if (remaining <= 0) {
      toast({ title: `Maximum ${MAX_IMAGES} images allowed`, variant: 'destructive' });
      return;
    }
    const newImages: ProductImage[] = [];
    for (let i = 0; i < Math.min(files.length, remaining); i++) {
      const file = files[i];
      if (!file.type.startsWith('image/')) continue;
      newImages.push({
        file, url: URL.createObjectURL(file),
        displayOrder: productImages.length + i,
        isPrimary: productImages.length === 0 && i === 0,
      });
    }
    if (files.length > remaining) {
      toast({ title: `Only ${remaining} more image(s) allowed (max ${MAX_IMAGES})` });
    }
    setProductImages(prev => [...prev, ...newImages]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (index: number) => {
    const image = productImages[index];
    if (image.url.startsWith('blob:')) URL.revokeObjectURL(image.url);
    setProductImages(prev => prev.filter((_, i) => i !== index));
  };

  const setPrimaryImage = (index: number) => {
    setProductImages(prev => prev.map((img, i) => ({ ...img, isPrimary: i === index })));
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFileSelect} />

      <div className="space-y-2">
        <Label>Product Images ({productImages.length}/{MAX_IMAGES})</Label>
        <div
          className={`border-2 border-dashed rounded-lg p-4 text-center transition-colors ${productImages.length >= MAX_IMAGES ? 'border-muted opacity-50 cursor-not-allowed' : 'border-muted-foreground/25 cursor-pointer hover:border-primary/50'}`}
          onClick={() => productImages.length < MAX_IMAGES && fileInputRef.current?.click()}
        >
          <Upload className="w-8 h-8 mx-auto text-muted-foreground" />
          <p className="mt-2 text-sm text-muted-foreground">
            {productImages.length >= MAX_IMAGES ? 'Maximum images reached' : 'Click to upload images'}
          </p>
        </div>

        {productImages.length > 0 && (
          <div className="grid grid-cols-4 gap-2 mt-3">
            {productImages.map((img, index) => (
              <div key={img.id || img.url} className="relative group">
                <img src={img.url} alt="" className="w-full aspect-square object-cover rounded" />
                {img.isPrimary && <Badge className="absolute top-1 left-1 text-xs">Primary</Badge>}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1">
                  <div className="flex gap-1">
                    <Button type="button" size="sm" variant="secondary" onClick={(e) => { e.stopPropagation(); setPrimaryImage(index); }} disabled={img.isPrimary}>
                      Set Primary
                    </Button>
                    <Button type="button" size="sm" variant="destructive" onClick={(e) => { e.stopPropagation(); removeImage(index); }}>
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                  {!img.file && img.url && !img.url.startsWith('blob:') && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button type="button" size="sm" variant="secondary" disabled={isEnhancingImage} className="mt-1">
                          {isEnhancingImage ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <Wand2 className="w-3 h-3 mr-1" />}
                          AI Enhance
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => onAIEnhanceImage(img.url, 'remove-background')}>Remove Background</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onAIEnhanceImage(img.url, 'enhance')}>Enhance Quality</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onAIEnhanceImage(img.url, 'studio')}>Studio Shot</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Product Name *</Label>
          <div className="flex gap-2">
            <Input id="name" autoComplete="off" value={formData.name} onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))} required className="flex-1" />
            <Button type="button" variant="outline" size="icon" onClick={onAIAutofill} disabled={isGeneratingAI || !formData.name} title="AI Autofill">
              {isGeneratingAI ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-amber-500" />}
            </Button>
          </div>
        </div>
        <div className="space-y-2">
          <Label>Category</Label>
          <Select value={formData.category_id} onValueChange={value => setFormData(prev => ({ ...prev, category_id: value }))}>
            <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
            <SelectContent>{categories?.map(cat => <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="brand">Brand</Label>
          <Input id="brand" autoComplete="off" value={formData.brand} onChange={e => setFormData(prev => ({ ...prev, brand: e.target.value }))} placeholder="e.g. Samsung" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="sku">SKU</Label>
          <Input id="sku" autoComplete="off" value={formData.sku} onChange={e => setFormData(prev => ({ ...prev, sku: e.target.value }))} placeholder="e.g. SAM-A17-BLK" />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" autoComplete="off" value={formData.description} onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))} rows={3} />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="price">Price (KSh) *</Label>
          <Input id="price" type="number" autoComplete="off" value={formData.price} onChange={e => setFormData(prev => ({ ...prev, price: e.target.value }))} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="old_price">Old Price (Optional)</Label>
          <Input id="old_price" type="number" autoComplete="off" value={formData.old_price} onChange={e => setFormData(prev => ({ ...prev, old_price: e.target.value }))} placeholder="For showing discount" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="cost">Cost (KSh)</Label>
          <Input id="cost" type="number" autoComplete="off" value={formData.cost} onChange={e => setFormData(prev => ({ ...prev, cost: e.target.value }))} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="stock">Stock Quantity *</Label>
          <Input id="stock" type="number" autoComplete="off" value={formData.stock_quantity} onChange={e => setFormData(prev => ({ ...prev, stock_quantity: e.target.value }))} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="min_stock">Min Stock Level</Label>
          <Input id="min_stock" type="number" autoComplete="off" value={formData.min_stock_level} onChange={e => setFormData(prev => ({ ...prev, min_stock_level: e.target.value }))} />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="warranty">Warranty</Label>
          <Input id="warranty" autoComplete="off" value={formData.warranty} onChange={e => setFormData(prev => ({ ...prev, warranty: e.target.value }))} placeholder="e.g. 1 Year" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="weight">Weight (kg)</Label>
          <Input id="weight" type="number" step="0.01" autoComplete="off" value={formData.weight} onChange={e => setFormData(prev => ({ ...prev, weight: e.target.value }))} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="dimensions">Dimensions</Label>
          <Input id="dimensions" autoComplete="off" value={formData.dimensions} onChange={e => setFormData(prev => ({ ...prev, dimensions: e.target.value }))} placeholder="e.g. 30x20x10 cm" />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="delivery">Delivery Badge Text</Label>
        <Input id="delivery" autoComplete="off" value={formData.delivery_badge_text} onChange={e => setFormData(prev => ({ ...prev, delivery_badge_text: e.target.value }))} />
      </div>

      <div className="flex items-center gap-3">
        <Switch checked={formData.is_flash_sale} onCheckedChange={checked => setFormData(prev => ({ ...prev, is_flash_sale: checked }))} />
        <Label>Include in Flash Sale</Label>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
          {editingProduct ? 'Update Product' : 'Add Product'}
        </Button>
      </div>
    </form>
  );
};

const ProductManager = () => {
  const { products, loading, refetch } = useDatabaseProducts();
  const { categories } = useCategories();
  const { generateProductData, isGenerating } = useAIProductAutofill();
  const { enhanceImage, isEnhancing } = useAIImageEnhance();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [productImages, setProductImages] = useState<ProductImage[]>([]);
  const [formData, setFormData] = useState<ProductFormData>({
    name: '', description: '', price: '', old_price: '', cost: '',
    stock_quantity: '', min_stock_level: '5', category_id: '',
    delivery_badge_text: 'Fast 1-3 Day Delivery', is_flash_sale: false,
    brand: '', sku: '', warranty: '', weight: '', dimensions: '',
  });

  const resetForm = useCallback(() => {
    setFormData({
      name: '', description: '', price: '', old_price: '', cost: '',
      stock_quantity: '', min_stock_level: '5', category_id: '',
      delivery_badge_text: 'Fast 1-3 Day Delivery', is_flash_sale: false,
      brand: '', sku: '', warranty: '', weight: '', dimensions: '',
    });
    setProductImages([]);
    setEditingProduct(null);
  }, []);

  const uploadProductImages = async (productId: string) => {
    const imagesToUpload = productImages.filter(img => img.file);
    if (imagesToUpload.length === 0) return;
    for (const image of imagesToUpload) {
      if (!image.file) continue;
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${image.file.name.split('.').pop()}`;
      const filePath = `products/${productId}/${fileName}`;
      const { data: uploadData, error: uploadError } = await supabase.storage.from('product-images').upload(filePath, image.file, { cacheControl: '3600', upsert: false });
      if (uploadError) throw uploadError;
      const { data: urlData } = supabase.storage.from('product-images').getPublicUrl(uploadData.path);
      await supabase.from('product_images').insert({ product_id: productId, image_url: urlData.publicUrl, image_path: uploadData.path, display_order: image.displayOrder, is_primary: image.isPrimary });
      if (image.isPrimary) {
        await supabase.from('products').update({ image_url: urlData.publicUrl }).eq('id', productId);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const productData: any = {
        name: formData.name, description: formData.description,
        price: parseFloat(formData.price),
        original_price: formData.old_price ? parseFloat(formData.old_price) : null,
        cost: formData.cost ? parseFloat(formData.cost) : 0,
        stock_quantity: parseInt(formData.stock_quantity),
        min_stock_level: parseInt(formData.min_stock_level || '5'),
        category_id: formData.category_id || null,
        is_flash_sale: formData.is_flash_sale,
        brand: formData.brand || null,
        sku: formData.sku || null,
        warranty: formData.warranty || null,
        weight: formData.weight ? parseFloat(formData.weight) : null,
        dimensions: formData.dimensions || null,
      };
      if (editingProduct) {
        const { error } = await supabase.from('products').update(productData).eq('id', editingProduct.id);
        if (error) throw error;
        await uploadProductImages(editingProduct.id);
        toast({ title: 'Product updated successfully' });
        setIsEditOpen(false);
      } else {
        const { data, error } = await supabase.from('products').insert([productData]).select().single();
        if (error) throw error;
        await uploadProductImages(data.id);
        toast({ title: 'Product added successfully' });
        setIsAddOpen(false);
      }
      resetForm();
      refetch();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = async (product: any) => {
    setEditingProduct(product);
    setFormData({
      name: product.name, description: product.description || '',
      price: product.price.toString(), old_price: product.old_price?.toString() || '',
      cost: product.cost?.toString() || '0',
      stock_quantity: product.stock_quantity.toString(),
      min_stock_level: product.min_stock_level?.toString() || '5',
      category_id: product.category_id || '',
      delivery_badge_text: product.delivery_badge_text || 'Fast 1-3 Day Delivery',
      is_flash_sale: product.is_flash_sale || false,
      brand: (product as any).brand || '',
      sku: (product as any).sku || '',
      warranty: (product as any).warranty || '',
      weight: (product as any).weight?.toString() || '',
      dimensions: (product as any).dimensions || '',
    });
    const { data: images } = await supabase.from('product_images').select('*').eq('product_id', product.id).order('display_order');
    setProductImages(images?.map(img => ({ id: img.id, url: img.image_url, path: img.image_path, displayOrder: img.display_order, isPrimary: img.is_primary })) || []);
    setIsEditOpen(true);
  };

  const handleDelete = async (productId: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await supabase.from('products').delete().eq('id', productId);
      toast({ title: 'Product deleted' });
      refetch();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const handleQuickUpdate = async (id: string, field: string, value: any) => {
    try {
      await supabase.from('products').update({ [field]: value }).eq('id', id);
      refetch();
      toast({ title: 'Updated' });
    } catch {
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const handleAIAutofill = async () => {
    const categoryName = categories?.find(c => c.id === formData.category_id)?.name;
    const result = await generateProductData(formData.name, categoryName);
    if (result) {
      setFormData(prev => ({
        ...prev,
        description: result.description || prev.description,
        price: result.suggested_price?.toString() || prev.price,
        old_price: result.suggested_old_price?.toString() || prev.old_price,
        cost: result.suggested_cost?.toString() || prev.cost,
      }));
    }
  };

  const handleAIEnhanceImage = async (imageUrl: string, action: 'remove-background' | 'enhance' | 'studio') => {
    const result = await enhanceImage(imageUrl, action);
    if (result) {
      setProductImages(prev => [...prev, {
        url: result.enhancedUrl,
        path: result.storagePath,
        displayOrder: prev.length,
        isPrimary: false,
      }]);
    }
  };

  const formProps = {
    formData, setFormData, productImages, setProductImages,
    categories, isLoading, editingProduct,
    onSubmit: handleSubmit,
    onCancel: () => { resetForm(); setIsAddOpen(false); setIsEditOpen(false); },
    onAIAutofill: handleAIAutofill,
    isGeneratingAI: isGenerating,
    onAIEnhanceImage: handleAIEnhanceImage,
    isEnhancingImage: isEnhancing,
  };

  if (loading) return <div className="text-center py-8">Loading products...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Package className="w-6 h-6" /> Product Manager</h1>
          <p className="text-muted-foreground">Add, edit, and manage products</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2"><Plus className="w-4 h-4" /> Add Product</Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Add New Product</DialogTitle></DialogHeader>
            <ProductForm {...formProps} />
            <p className="text-xs text-muted-foreground border-t pt-3 mt-2">💡 Save the product first, then edit it to add variants (Color, RAM, Storage, Size).</p>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Search products..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-10" />
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Variants</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Flash Sale</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No products found</TableCell></TableRow>
              ) : filteredProducts.map(product => {
                const variants = (product as any).product_variants || [];
                const variantAttrs = variants.reduce((acc: Set<string>, v: any) => {
                  if (v.name) acc.add(v.name);
                  return acc;
                }, new Set<string>());
                return (
                <TableRow key={product.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <img src={product.image_url || '/placeholder.svg'} alt={product.name} className="w-12 h-12 object-cover rounded" />
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-muted-foreground">{(product as any).categories?.name || 'Uncategorized'}</p>
                        {(product as any).brand && <p className="text-xs text-muted-foreground">{(product as any).brand}</p>}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {variants.length > 0 ? (
                      <div className="space-y-1">
                        <Badge variant="secondary" className="text-xs">{variants.length} variant{variants.length > 1 ? 's' : ''}</Badge>
                        <div className="flex flex-wrap gap-1">
                          {Array.from(variantAttrs).map((attr: string) => (
                            <Badge key={attr} variant="outline" className="text-[10px]">{attr}</Badge>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">None</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Input type="number" className="w-24" defaultValue={product.price} onBlur={e => handleQuickUpdate(product.id, 'price', parseFloat(e.target.value))} />
                  </TableCell>
                  <TableCell>
                    <Input type="number" className="w-20" defaultValue={product.stock_quantity} onBlur={e => handleQuickUpdate(product.id, 'stock_quantity', parseInt(e.target.value))} />
                  </TableCell>
                  <TableCell>
                    <Switch checked={(product as any).is_flash_sale || false} onCheckedChange={checked => handleQuickUpdate(product.id, 'is_flash_sale', checked)} />
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button variant="outline" size="icon" onClick={() => handleEdit(product)}><Edit className="w-4 h-4" /></Button>
                      <Button variant="destructive" size="icon" onClick={() => handleDelete(product.id)}><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Edit Product</DialogTitle></DialogHeader>
          <ProductForm {...formProps} />
          {editingProduct && (
            <div className="border-t border-border/30 pt-4 mt-4">
              <VariantManager
                productId={editingProduct.id}
                basePrice={parseFloat(formData.price) || 0}
                onVariantsChanged={() => refetch()}
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProductManager;
