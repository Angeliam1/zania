import React, { useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Edit, Trash2, Upload, Eye, Package, X } from 'lucide-react';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { useCategories } from '@/hooks/useCategories';
import { useProductImageSync } from '@/hooks/useProductImageSync';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { DatabaseProduct } from '@/types';
import ImageUpload from './ImageUpload';
import ProductImageUpload from './ProductImageUpload';
import { useQueryClient } from '@tanstack/react-query';

const ProductsAdmin = () => {
  const queryClient = useQueryClient();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<DatabaseProduct | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [productImages, setProductImages] = useState<any[]>([]);
  
  const { products, loading: productsLoading, refetch } = useDatabaseProducts();
  const { categories } = useCategories();
  const { syncPrimaryImage, ensurePrimaryImage } = useProductImageSync();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    old_price: '',
    cost: '',
    stock_quantity: '',
    min_stock_level: '',
    barcode: '',
    category_id: '',
    image_url: '',
    delivery_badge_text: '',
    is_flash_sale: false,
    features: [] as string[],
  });

  // Stable input handlers to prevent keyboard disappearing
  const handleInputChange = useCallback((field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  const addFeature = useCallback(() => {
    setFormData(prev => ({ ...prev, features: [...prev.features, ''] }));
  }, []);

  const updateFeature = useCallback((index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.map((feature, i) => i === index ? value : feature)
    }));
  }, []);

  const removeFeature = useCallback((index: number) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index)
    }));
  }, []);

  const resetForm = useCallback(() => {
    setFormData({
      name: '',
      description: '',
      price: '',
      old_price: '',
      cost: '',
      stock_quantity: '',
      min_stock_level: '',
      barcode: '',
      category_id: '',
      image_url: '',
      delivery_badge_text: '',
      is_flash_sale: false,
      features: [],
    });
    setProductImages([]);
  }, []);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Prevent saving when images exist but none is marked primary
      if (productImages.length > 0) {
        const hasPrimary = productImages.some((img: any) => img.isPrimary || img.is_primary);
        if (!hasPrimary) {
          toast({
            title: 'Primary image required',
            description: 'Please select a primary image (star) before saving this product.',
            variant: 'destructive',
          });
          setIsLoading(false);
          return;
        }
      }

      const productData = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        old_price: formData.old_price ? parseFloat(formData.old_price) : null,
        cost: parseFloat(formData.cost) || 0,
        stock_quantity: parseInt(formData.stock_quantity),
        min_stock_level: parseInt(formData.min_stock_level) || 5,
        category_id: formData.category_id || null,
        barcode: formData.barcode && formData.barcode.trim() !== '' ? formData.barcode.trim() : null,
        image_url: formData.image_url || null,
        delivery_badge_text: formData.delivery_badge_text || null,
        is_flash_sale: formData.is_flash_sale || false,
        features: formData.features.filter(f => f.trim() !== ''),
      };

      let productId;

      if (editingProduct) {
        const { error } = await supabase
          .from('products')
          .update(productData)
          .eq('id', editingProduct.id);

        if (error) throw error;
        productId = editingProduct.id;

        // Auto-upload any pending images
        await uploadPendingImages(editingProduct.id);

        toast({
          title: "Success!",
          description: "Product and images updated successfully",
        });
        setIsEditDialogOpen(false);
      } else {
        const { data, error } = await supabase
          .from('products')
          .insert([{
            ...productData,
            sku: '', // Let the trigger generate the SKU
          }])
          .select()
          .single();

        if (error) throw error;
        productId = data.id;

        // Auto-upload any pending images
        await uploadPendingImages(productId);

        toast({
          title: "Success!",
          description: "Product and images added successfully!",
        });
        setIsAddDialogOpen(false);
      }

      resetForm();
      setEditingProduct(null);
      await refetch();
      queryClient.invalidateQueries({ queryKey: ['products'] });
    } catch (error) {
      console.error('Product save error:', error);
      toast({
        title: "Error",
        description: error.message || "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [formData, editingProduct, resetForm, refetch, productImages, queryClient]);

  const uploadPendingImages = async (productId: string) => {
    const imagesToUpload = productImages.filter(img => img.file && !img.id);
    if (imagesToUpload.length === 0) {
      // No new images to upload, but still sync existing primary image
      await ensurePrimaryImage(productId);
      return;
    }

    try {
      const uploadPromises = imagesToUpload.map(async (image) => {
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.jpg`;
        const filePath = `products/${productId}/${fileName}`;

        // Upload to storage
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(filePath, image.file!, {
            cacheControl: '3600',
            upsert: false
          });

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('product-images')
          .getPublicUrl(uploadData.path);

        // Save to database
        const { data: dbData, error: dbError } = await supabase
          .from('product_images')
          .insert({
            product_id: productId,
            image_url: urlData.publicUrl,
            image_path: uploadData.path,
            display_order: image.displayOrder,
            is_primary: image.isPrimary,
            alt_text: image.altText || image.file?.name,
            file_size: image.fileSize,
            mime_type: image.mimeType,
            width: image.width,
            height: image.height
          })
          .select()
          .single();

        if (dbError) throw dbError;

        return { ...image, id: dbData.id, url: urlData.publicUrl, path: uploadData.path };
      });

      await Promise.all(uploadPromises);
      
      // CRITICAL: Sync primary image to products table after all uploads
      await syncPrimaryImage(productId);
      
      // Clear the productImages state to remove pending images
      setProductImages([]);
      
      // Refetch products to get updated data immediately
      await refetch();
      queryClient.invalidateQueries({ queryKey: ['products'] });
      
      console.log(`Product ${productId} images uploaded and synced successfully`);
      
    } catch (error) {
      console.error('Error uploading images:', error);
      throw error;
    }
  };

  const handleEdit = async (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description || '',
      price: product.price.toString(),
      old_price: product.old_price?.toString() || '',
      cost: product.cost.toString(),
      stock_quantity: product.stock_quantity.toString(),
      min_stock_level: product.min_stock_level.toString(),
      barcode: product.barcode || '',
      category_id: product.category_id || '',
      image_url: product.image_url || '',
      delivery_badge_text: product.delivery_badge_text || '',
      is_flash_sale: product.is_flash_sale || false,
      features: Array.isArray(product.features) ? product.features : [],
    });

    // Load existing images for this product
    try {
      const { data: existingImages } = await supabase
        .from('product_images')
        .select('*')
        .eq('product_id', product.id)
        .order('display_order');

      setProductImages(existingImages || []);
    } catch (error) {
      console.error('Error loading product images:', error);
      setProductImages([]);
    }

    setIsEditDialogOpen(true);
  };

  const handleDelete = async (productId) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId);

      if (error) throw error;

      toast({
        title: "Success!",
        description: "Product deleted successfully",
      });
      await refetch();
      queryClient.invalidateQueries({ queryKey: ['products'] });
    } catch (error) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete product",
        variant: "destructive",
      });
    }
  };

  const handleCloseDialog = useCallback(() => {
    setIsAddDialogOpen(false);
    setIsEditDialogOpen(false);
    resetForm();
    setEditingProduct(null);
  }, [resetForm]);

  // Render inline form - useMemo was causing keyboard focus loss
  const renderProductForm = () => (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name">Product Name *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            placeholder="iPhone 15 Pro"
            required
            autoComplete="off"
          />
        </div>
        <div>
          <Label>Category</Label>
          <Select 
            value={formData.category_id} 
            onValueChange={(value) => handleInputChange('category_id', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {categories?.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => handleInputChange('description', e.target.value)}
          placeholder="Product description..."
          rows={3}
          autoComplete="off"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <Label htmlFor="price">Price (KSh) *</Label>
          <Input
            id="price"
            type="number"
            value={formData.price}
            onChange={(e) => handleInputChange('price', e.target.value)}
            placeholder="29999"
            required
            autoComplete="off"
          />
        </div>
        <div>
          <Label htmlFor="old_price">Old Price (Optional)</Label>
          <Input
            id="old_price"
            type="number"
            value={formData.old_price || ''}
            onChange={(e) => handleInputChange('old_price', e.target.value)}
            placeholder="34999"
            autoComplete="off"
          />
        </div>
        <div>
          <Label htmlFor="cost">Cost (KSh)</Label>
          <Input
            id="cost"
            type="number"
            value={formData.cost}
            onChange={(e) => handleInputChange('cost', e.target.value)}
            placeholder="25000"
            required
            autoComplete="off"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="stock_quantity">Stock Quantity *</Label>
          <Input
            id="stock_quantity"
            type="number"
            value={formData.stock_quantity}
            onChange={(e) => handleInputChange('stock_quantity', e.target.value)}
            placeholder="100"
            required
            autoComplete="off"
          />
        </div>
        <div>
          <Label htmlFor="min_stock_level">Min Stock Level</Label>
          <Input
            id="min_stock_level"
            type="number"
            value={formData.min_stock_level}
            onChange={(e) => handleInputChange('min_stock_level', e.target.value)}
            placeholder="10"
            required
            autoComplete="off"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="delivery_badge">Delivery Badge Text</Label>
        <Input
          id="delivery_badge"
          value={formData.delivery_badge_text || ''}
          onChange={(e) => handleInputChange('delivery_badge_text', e.target.value)}
          placeholder="Fast 1 Day Delivery"
          autoComplete="off"
        />
      </div>

      <div>
        <Label htmlFor="barcode">Barcode (Optional)</Label>
        <Input
          id="barcode"
          value={formData.barcode}
          onChange={(e) => handleInputChange('barcode', e.target.value)}
          placeholder="123456789012"
          autoComplete="off"
        />
      </div>

      <div>
        <Label>Product Features</Label>
        <div className="space-y-2">
          {formData.features.map((feature, index) => (
            <div key={`feature-${index}`} className="flex gap-2">
              <Input
                value={feature}
                onChange={(e) => updateFeature(index, e.target.value)}
                placeholder="Enter product feature..."
                className="flex-1"
                autoComplete="off"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => removeFeature(index)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            onClick={addFeature}
            className="w-full"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Feature
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="is_flash_sale"
          checked={formData.is_flash_sale || false}
          onChange={(e) => handleInputChange('is_flash_sale', e.target.checked ? 'true' : '')}
          className="w-4 h-4"
        />
        <Label htmlFor="is_flash_sale" className="cursor-pointer">Include in Flash Sale</Label>
      </div>

      <ProductImageUpload
        productId={editingProduct?.id || 'temp'}
        existingImages={productImages.map(img => ({
          id: img.id,
          url: img.image_url || img.url,
          path: img.image_path,
          displayOrder: img.display_order ?? img.displayOrder ?? 0,
          isPrimary: img.is_primary ?? img.isPrimary ?? false,
          altText: img.alt_text || img.altText,
          fileSize: img.file_size || img.fileSize,
          mimeType: img.mime_type || img.mimeType,
          width: img.width,
          height: img.height,
          file: img.file
        }))}
        onImagesChange={(images) => setProductImages(images)}
        maxImages={10}
        maxFileSizeMB={200}
      />

      <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-4">
        <Button 
          type="button" 
          variant="outline" 
          onClick={handleCloseDialog}
          className="w-full sm:w-auto"
        >
          Cancel
        </Button>
        <Button 
          type="submit" 
          disabled={isLoading}
          className="w-full sm:w-auto"
        >
          {isLoading ? 'Saving...' : editingProduct ? 'Update Product' : 'Add Product'}
        </Button>
      </div>
    </form>
  );

  if (productsLoading) {
    return <div>Loading products...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Products</h2>
          <p className="text-muted-foreground">Manage your store inventory</p>
        </div>
        
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add Product
            </Button>
          </DialogTrigger>
          <DialogContent className="w-[95vw] max-w-4xl h-[90vh] max-h-[90vh] overflow-y-auto p-4 md:p-6">
            <DialogHeader>
              <DialogTitle>Add New Product</DialogTitle>
            </DialogHeader>
            <div className="pr-2">
              {renderProductForm()}
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="w-[95vw] max-w-4xl h-[90vh] max-h-[90vh] overflow-y-auto p-4 md:p-6">
            <DialogHeader>
              <DialogTitle>Edit Product</DialogTitle>
            </DialogHeader>
            <div className="pr-2">
              {renderProductForm()}
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Product List ({products?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products?.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-muted-foreground truncate max-w-xs">
                          {product.description}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      {categories?.find(c => c.id === product.category_id)?.name || 'Uncategorized'}
                    </TableCell>
                    <TableCell>KSh {product.price.toLocaleString()}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span>{product.stock_quantity}</span>
                        {product.stock_quantity <= product.min_stock_level && (
                          <Badge variant="destructive">Low Stock</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={product.is_active ? "default" : "secondary"}>
                        {product.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(product)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(product.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          
          {!products?.length && (
            <div className="text-center py-8">
              <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">No products yet</h3>
              <p className="text-muted-foreground">Add your first product to get started</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ProductsAdmin;