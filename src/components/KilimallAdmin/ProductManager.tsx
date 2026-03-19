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
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import { Plus, Edit, Trash2, Upload, Package, Loader2, X, Search, Sparkles, Wand2, Layers } from 'lucide-react';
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
  is_flash_sale: boolean;
  brand: string;
  sku: string;
  warranty: string;
  weight: string;
  dimensions: string;
}

const MAX_IMAGES = 10;

const INITIAL_FORM: ProductFormData = {
  name: '', description: '', price: '', old_price: '', cost: '',
  stock_quantity: '', min_stock_level: '5', category_id: '',
  is_flash_sale: false, brand: '', sku: '', warranty: '', weight: '', dimensions: '',
};

// ─── Product Form (stable component to avoid focus loss) ───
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
    if (remaining <= 0) { toast({ title: `Maximum ${MAX_IMAGES} images allowed`, variant: 'destructive' }); return; }
    const newImages: ProductImage[] = [];
    for (let i = 0; i < Math.min(files.length, remaining); i++) {
      const file = files[i];
      if (!file.type.startsWith('image/')) continue;
      newImages.push({ file, url: URL.createObjectURL(file), displayOrder: productImages.length + i, isPrimary: productImages.length === 0 && i === 0 });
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

      {/* Images */}
      <div className="space-y-2">
        <Label>Images ({productImages.length}/{MAX_IMAGES})</Label>
        <div
          className={`border-2 border-dashed rounded-lg p-3 text-center transition-colors ${productImages.length >= MAX_IMAGES ? 'border-muted opacity-50' : 'border-muted-foreground/25 cursor-pointer hover:border-primary/50'}`}
          onClick={() => productImages.length < MAX_IMAGES && fileInputRef.current?.click()}
        >
          <Upload className="w-6 h-6 mx-auto text-muted-foreground" />
          <p className="text-xs text-muted-foreground mt-1">Click to upload</p>
        </div>
        {productImages.length > 0 && (
          <div className="grid grid-cols-4 gap-2">
            {productImages.map((img, index) => (
              <div key={img.id || img.url} className="relative group">
                <img src={img.url} alt="" className="w-full aspect-square object-cover rounded" />
                {img.isPrimary && <Badge className="absolute top-0.5 left-0.5 text-[9px] px-1">Primary</Badge>}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                  <Button type="button" size="sm" variant="secondary" className="h-6 text-[10px] px-1" onClick={(e) => { e.stopPropagation(); setPrimaryImage(index); }} disabled={img.isPrimary}>★</Button>
                  <Button type="button" size="sm" variant="destructive" className="h-6 text-[10px] px-1" onClick={(e) => { e.stopPropagation(); removeImage(index); }}>✕</Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Name + AI */}
      <div className="space-y-2">
        <Label htmlFor="name">Product Name *</Label>
        <div className="flex gap-2">
          <Input id="name" autoComplete="off" value={formData.name} onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))} required className="flex-1" />
          <Button type="button" variant="outline" size="icon" onClick={onAIAutofill} disabled={isGeneratingAI || !formData.name} title="AI Autofill">
            {isGeneratingAI ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-amber-500" />}
          </Button>
        </div>
      </div>

      {/* Category + Brand */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label>Category</Label>
          <Select value={formData.category_id} onValueChange={value => setFormData(prev => ({ ...prev, category_id: value }))}>
            <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
            <SelectContent>{categories?.map(cat => <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="brand">Brand</Label>
          <Input id="brand" autoComplete="off" value={formData.brand} onChange={e => setFormData(prev => ({ ...prev, brand: e.target.value }))} placeholder="e.g. Samsung" />
        </div>
      </div>

      {/* SKU */}
      <div className="space-y-1">
        <Label htmlFor="sku">SKU</Label>
        <Input id="sku" autoComplete="off" value={formData.sku} onChange={e => setFormData(prev => ({ ...prev, sku: e.target.value }))} placeholder="e.g. SAM-A17-BLK" />
      </div>

      {/* Description */}
      <div className="space-y-1">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" autoComplete="off" value={formData.description} onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))} rows={2} />
      </div>

      {/* Pricing */}
      <div className="grid grid-cols-3 gap-2">
        <div className="space-y-1">
          <Label htmlFor="price" className="text-xs">Price (KSh) *</Label>
          <Input id="price" type="number" autoComplete="off" value={formData.price} onChange={e => setFormData(prev => ({ ...prev, price: e.target.value }))} required />
        </div>
        <div className="space-y-1">
          <Label htmlFor="old_price" className="text-xs">Old Price</Label>
          <Input id="old_price" type="number" autoComplete="off" value={formData.old_price} onChange={e => setFormData(prev => ({ ...prev, old_price: e.target.value }))} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="cost" className="text-xs">Cost (KSh)</Label>
          <Input id="cost" type="number" autoComplete="off" value={formData.cost} onChange={e => setFormData(prev => ({ ...prev, cost: e.target.value }))} />
        </div>
      </div>

      {/* Stock */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label htmlFor="stock" className="text-xs">Stock Quantity *</Label>
          <Input id="stock" type="number" autoComplete="off" value={formData.stock_quantity} onChange={e => setFormData(prev => ({ ...prev, stock_quantity: e.target.value }))} required />
        </div>
        <div className="space-y-1">
          <Label htmlFor="min_stock" className="text-xs">Min Stock Level</Label>
          <Input id="min_stock" type="number" autoComplete="off" value={formData.min_stock_level} onChange={e => setFormData(prev => ({ ...prev, min_stock_level: e.target.value }))} />
        </div>
      </div>

      {/* Extra details */}
      <div className="grid grid-cols-3 gap-2">
        <div className="space-y-1">
          <Label htmlFor="warranty" className="text-xs">Warranty</Label>
          <Input id="warranty" autoComplete="off" value={formData.warranty} onChange={e => setFormData(prev => ({ ...prev, warranty: e.target.value }))} placeholder="1 Year" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="weight" className="text-xs">Weight (kg)</Label>
          <Input id="weight" type="number" step="0.01" autoComplete="off" value={formData.weight} onChange={e => setFormData(prev => ({ ...prev, weight: e.target.value }))} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="dimensions" className="text-xs">Dimensions</Label>
          <Input id="dimensions" autoComplete="off" value={formData.dimensions} onChange={e => setFormData(prev => ({ ...prev, dimensions: e.target.value }))} placeholder="30x20x10" />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Switch checked={formData.is_flash_sale} onCheckedChange={checked => setFormData(prev => ({ ...prev, is_flash_sale: checked }))} />
        <Label className="text-sm">Flash Sale</Label>
      </div>

      {/* Sticky save buttons */}
      <div className="flex gap-2 pt-3 sticky bottom-0 bg-background pb-2 border-t border-border">
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1">Cancel</Button>
        <Button type="submit" disabled={isLoading} className="flex-1">
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : null}
          {editingProduct ? 'Update' : 'Save Product'}
        </Button>
      </div>
    </form>
  );
};

// ─── Product Card (mobile-friendly) ───
const ProductCard = ({ product, onEdit, onDelete, onQuickUpdate }: {
  product: any;
  onEdit: (p: any) => void;
  onDelete: (id: string) => void;
  onQuickUpdate: (id: string, field: string, value: any) => void;
}) => {
  const variants = product.product_variants || [];
  const variantAttrs = [...new Set(variants.map((v: any) => v.name).filter(Boolean))];

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-3">
        <div className="flex gap-3">
          <img
            src={product.image_url || '/placeholder.svg'}
            alt={product.name}
            className="w-16 h-16 object-cover rounded-md flex-shrink-0"
          />
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm line-clamp-2">{product.name}</p>
            <p className="text-xs text-muted-foreground">{product.categories?.name || 'Uncategorized'}</p>
            {product.brand && <p className="text-xs text-muted-foreground">{product.brand}</p>}
          </div>
        </div>

        {/* Price & Stock row */}
        <div className="flex items-center gap-3 mt-3">
          <div className="flex-1">
            <p className="text-xs text-muted-foreground">Price</p>
            <p className="font-bold text-sm">KSh {product.price?.toLocaleString()}</p>
          </div>
          <div className="flex-1">
            <p className="text-xs text-muted-foreground">Stock</p>
            <p className={`font-bold text-sm ${product.stock_quantity <= 5 ? 'text-destructive' : ''}`}>
              {product.stock_quantity}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-1">Flash</p>
            <Switch
              checked={product.is_flash_sale || false}
              onCheckedChange={checked => onQuickUpdate(product.id, 'is_flash_sale', checked)}
            />
          </div>
        </div>

        {/* Variants */}
        <div className="mt-2">
          {variants.length > 0 ? (
            <div className="flex flex-wrap gap-1 items-center">
              <Badge variant="secondary" className="text-[10px]">
                <Layers className="w-3 h-3 mr-0.5" />
                {variants.length} variant{variants.length > 1 ? 's' : ''}
              </Badge>
              {variantAttrs.map((attr: string) => (
                <Badge key={attr} variant="outline" className="text-[10px]">{attr}</Badge>
              ))}
            </div>
          ) : (
            <p className="text-[10px] text-muted-foreground">No variants — tap Edit to add Color, RAM, Size</p>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-3">
          <Button variant="outline" size="sm" className="flex-1 h-8 text-xs" onClick={() => onEdit(product)}>
            <Edit className="w-3 h-3 mr-1" /> Edit & Variants
          </Button>
          <Button variant="destructive" size="sm" className="h-8 text-xs px-3" onClick={() => onDelete(product.id)}>
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

// ─── Main ProductManager ───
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
  const [formData, setFormData] = useState<ProductFormData>({ ...INITIAL_FORM });

  const resetForm = useCallback(() => {
    setFormData({ ...INITIAL_FORM });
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
        resetForm();
      } else {
        // Create product then auto-open edit dialog for variants
        const { data, error } = await supabase.from('products').insert([productData]).select().single();
        if (error) throw error;
        await uploadProductImages(data.id);
        toast({ title: 'Product created! Now add variants below.' });
        setIsAddOpen(false);

        // Auto-open edit dialog so user can immediately add variants
        await refetch();
        setEditingProduct(data);
        setFormData({
          name: data.name, description: data.description || '',
          price: data.price.toString(), old_price: data.original_price?.toString() || '',
          cost: data.cost?.toString() || '0',
          stock_quantity: data.stock_quantity?.toString() || '0',
          min_stock_level: data.min_stock_level?.toString() || '5',
          category_id: data.category_id || '',
          is_flash_sale: data.is_flash_sale || false,
          brand: data.brand || '', sku: data.sku || '',
          warranty: data.warranty || '', weight: data.weight?.toString() || '',
          dimensions: data.dimensions || '',
        });
        setProductImages([]);
        setIsEditOpen(true);
        return; // skip resetForm
      }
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
      price: product.price.toString(), old_price: product.original_price?.toString() || '',
      cost: product.cost?.toString() || '0',
      stock_quantity: (product.stock_quantity ?? 0).toString(),
      min_stock_level: (product.min_stock_level ?? 5).toString(),
      category_id: product.category_id || '',
      is_flash_sale: product.is_flash_sale || false,
      brand: product.brand || '', sku: product.sku || '',
      warranty: product.warranty || '', weight: product.weight?.toString() || '',
      dimensions: product.dimensions || '',
    });
    const { data: images } = await supabase.from('product_images').select('*').eq('product_id', product.id).order('display_order');
    setProductImages(images?.map(img => ({ id: img.id, url: img.image_url, path: img.image_path || undefined, displayOrder: img.display_order ?? 0, isPrimary: img.is_primary ?? false })) || []);
    setIsEditOpen(true);
  };

  const handleDelete = async (productId: string) => {
    if (!confirm('Delete this product and all its variants?')) return;
    try {
      await supabase.from('product_variants').delete().eq('product_id', productId);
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
      setProductImages(prev => [...prev, { url: result.enhancedUrl, path: result.storagePath, displayOrder: prev.length, isPrimary: false }]);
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

  if (loading) return (
    <div className="flex items-center justify-center py-12">
      <Loader2 className="w-6 h-6 animate-spin text-primary mr-2" />
      <span className="text-muted-foreground">Loading products...</span>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-lg sm:text-2xl font-bold flex items-center gap-2">
            <Package className="w-5 h-5" /> Products
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">{products.length} products</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1"><Plus className="w-4 h-4" /> Add</Button>
          </DialogTrigger>
          <DialogContent className="w-[95vw] max-w-2xl max-h-[90dvh] overflow-y-auto p-4">
            <DialogHeader><DialogTitle>Add New Product</DialogTitle></DialogHeader>
            <ProductForm {...formProps} />
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Search products..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-10" />
      </div>

      {/* Product list — cards on mobile */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <Package className="w-10 h-10 mx-auto mb-2 opacity-30" />
          <p>No products found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredProducts.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onQuickUpdate={handleQuickUpdate}
            />
          ))}
        </div>
      )}

      {/* Edit Dialog with Variant Manager */}
      <Dialog open={isEditOpen} onOpenChange={(open) => { setIsEditOpen(open); if (!open) resetForm(); }}>
        <DialogContent className="w-[95vw] max-w-3xl max-h-[90dvh] overflow-y-auto p-4">
          <DialogHeader>
            <DialogTitle className="text-base">
              Edit: {editingProduct?.name}
            </DialogTitle>
          </DialogHeader>

          <ProductForm {...formProps} />

          {/* Variant Manager — always visible in edit mode */}
          {editingProduct && (
            <div className="border-t border-border pt-4 mt-2">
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
