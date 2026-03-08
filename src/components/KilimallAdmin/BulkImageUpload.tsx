import React, { useState, useRef, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  ImageIcon,
  Upload,
  CheckCircle,
  Search,
  Loader2,
  Filter,
  XCircle,
  Camera
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface UploadState {
  productId: string;
  status: 'uploading' | 'done' | 'error';
  progress: number;
  error?: string;
}

const BulkImageUpload = () => {
  const { products, loading, refetch } = useDatabaseProducts();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [imageFilter, setImageFilter] = useState<'all' | 'missing' | 'has'>('missing');
  const [uploadStates, setUploadStates] = useState<Record<string, UploadState>>({});
  const [globalUploading, setGlobalUploading] = useState(false);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const bulkInputRef = useRef<HTMLInputElement>(null);

  // Get unique categories
  const categories = Array.from(new Set(products.map(p => p.categories?.name).filter(Boolean)));

  // Filter products
  const filtered = products.filter(p => {
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (categoryFilter !== 'all' && p.categories?.name !== categoryFilter) return false;
    const hasImage = !!(p.image_url && p.image_url.trim());
    if (imageFilter === 'missing' && hasImage) return false;
    if (imageFilter === 'has' && !hasImage) return false;
    return true;
  });

  const missingCount = products.filter(p => !p.image_url || !p.image_url.trim()).length;
  const hasImageCount = products.length - missingCount;

  const uploadImageForProduct = useCallback(async (productId: string, file: File) => {
    setUploadStates(prev => ({
      ...prev,
      [productId]: { productId, status: 'uploading', progress: 20 }
    }));

    try {
      // 1. Upload to storage
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${ext}`;
      const filePath = `products/${productId}/${fileName}`;

      setUploadStates(prev => ({
        ...prev,
        [productId]: { ...prev[productId], progress: 40 }
      }));

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(filePath, file, { cacheControl: '3600', upsert: false });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('product-images')
        .getPublicUrl(uploadData.path);

      const publicUrl = urlData.publicUrl;

      setUploadStates(prev => ({
        ...prev,
        [productId]: { ...prev[productId], progress: 70 }
      }));

      // 2. Insert into product_images table
      const { error: imgError } = await supabase
        .from('product_images')
        .insert({
          product_id: productId,
          image_url: publicUrl,
          image_path: filePath,
          display_order: 0,
          is_primary: true,
        });

      if (imgError) throw imgError;

      setUploadStates(prev => ({
        ...prev,
        [productId]: { ...prev[productId], progress: 85 }
      }));

      // 3. Update products.image_url directly
      const { error: prodError } = await supabase
        .from('products')
        .update({ image_url: publicUrl })
        .eq('id', productId);

      if (prodError) throw prodError;

      setUploadStates(prev => ({
        ...prev,
        [productId]: { productId, status: 'done', progress: 100 }
      }));

    } catch (err: any) {
      console.error(`Upload failed for ${productId}:`, err);
      setUploadStates(prev => ({
        ...prev,
        [productId]: { productId, status: 'error', progress: 0, error: err.message }
      }));
    }
  }, []);

  const handleSingleUpload = useCallback(async (productId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast({ title: 'Not an image file', variant: 'destructive' });
      return;
    }
    await uploadImageForProduct(productId, file);
    // Reset input
    if (fileInputRefs.current[productId]) {
      fileInputRefs.current[productId]!.value = '';
    }
  }, [uploadImageForProduct]);

  // Bulk upload: match filenames to product names
  const handleBulkUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setGlobalUploading(true);
    const fileArray = Array.from(files);
    let matched = 0;
    let unmatched = 0;

    // Try to match each file to a product by filename similarity
    const productsWithoutImages = products.filter(p => !p.image_url || !p.image_url.trim());

    for (const file of fileArray) {
      const cleanName = file.name.replace(/\.[^.]+$/, '').toLowerCase().replace(/[-_]/g, ' ');

      // Find best matching product
      let bestMatch: typeof products[0] | null = null;
      let bestScore = 0;

      for (const product of productsWithoutImages) {
        const pName = product.name.toLowerCase();
        // Simple word overlap scoring
        const fileWords = cleanName.split(/\s+/);
        const prodWords = pName.split(/\s+/);
        const overlap = fileWords.filter(w => prodWords.some(pw => pw.includes(w) || w.includes(pw))).length;
        const score = overlap / Math.max(fileWords.length, prodWords.length);

        if (score > bestScore && score >= 0.3) {
          bestScore = score;
          bestMatch = product;
        }
      }

      if (bestMatch && !uploadStates[bestMatch.id]) {
        await uploadImageForProduct(bestMatch.id, file);
        // Remove from candidates so we don't double-assign
        const idx = productsWithoutImages.indexOf(bestMatch);
        if (idx > -1) productsWithoutImages.splice(idx, 1);
        matched++;
      } else {
        unmatched++;
      }
    }

    setGlobalUploading(false);
    if (bulkInputRef.current) bulkInputRef.current.value = '';

    toast({
      title: 'Bulk upload complete',
      description: `${matched} images matched to products, ${unmatched} unmatched.`,
    });

    // Refresh product list
    setTimeout(() => refetch(), 1000);
  }, [products, uploadStates, uploadImageForProduct, refetch]);

  const getProductStatus = (productId: string, imageUrl?: string | null) => {
    const state = uploadStates[productId];
    if (state?.status === 'uploading') return 'uploading';
    if (state?.status === 'done') return 'done';
    if (state?.status === 'error') return 'error';
    if (imageUrl && imageUrl.trim()) return 'has-image';
    return 'missing';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Camera className="w-6 h-6 text-primary" />
          Bulk Image Upload
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          Upload product images individually or in bulk by matching filenames to product names
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold">{products.length}</p>
            <p className="text-xs text-muted-foreground">Total Products</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-primary">{hasImageCount}</p>
            <p className="text-xs text-muted-foreground">With Images</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-destructive">{missingCount}</p>
            <p className="text-xs text-muted-foreground">Missing Images</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-primary">
              {Math.round((hasImageCount / Math.max(products.length, 1)) * 100)}%
            </p>
            <p className="text-xs text-muted-foreground">Coverage</p>
          </CardContent>
        </Card>
      </div>

      <Progress value={(hasImageCount / Math.max(products.length, 1)) * 100} className="h-2" />

      {/* Bulk Upload */}
      <Card className="border-primary/30 bg-primary/5">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Bulk Upload by Filename Match</CardTitle>
          <CardDescription>
            Select multiple image files at once. Filenames will be matched to product names automatically.
            <br />
            <strong>Tip:</strong> Name files like "Samsung-Galaxy-S24.jpg" or "Vitron 43 QLED TV.png" for best matching.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <input
            ref={bulkInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleBulkUpload}
          />
          <Button
            onClick={() => bulkInputRef.current?.click()}
            disabled={globalUploading}
            className="gap-2"
          >
            {globalUploading ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Matching & Uploading...</>
            ) : (
              <><Upload className="w-4 h-4" /> Select Multiple Images</>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-[180px]">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map(cat => (
              <SelectItem key={cat} value={cat!}>{cat}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={imageFilter} onValueChange={(v) => setImageFilter(v as any)}>
          <SelectTrigger className="w-[160px]">
            <ImageIcon className="w-4 h-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Products</SelectItem>
            <SelectItem value="missing">Missing Images</SelectItem>
            <SelectItem value="has">Has Images</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <p className="text-sm text-muted-foreground">
        Showing {filtered.length} of {products.length} products
      </p>

      {/* Product Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {filtered.map((product) => {
            const status = getProductStatus(product.id, product.image_url);
            const uploadState = uploadStates[product.id];

            return (
              <Card
                key={product.id}
                className={`overflow-hidden transition-all hover:shadow-md ${
                  status === 'done' ? 'ring-2 ring-green-500/50' :
                  status === 'error' ? 'ring-2 ring-destructive/50' :
                  status === 'has-image' ? 'ring-1 ring-green-300/30' :
                  'ring-1 ring-orange-300/30'
                }`}
              >
                <CardContent className="p-0">
                  {/* Image area */}
                  <div className="aspect-square bg-muted/30 relative flex items-center justify-center overflow-hidden">
                    {(status === 'has-image' || status === 'done') && (product.image_url || uploadState?.status === 'done') ? (
                      <img
                        src={product.image_url || ''}
                        alt={product.name}
                        className="w-full h-full object-contain p-2"
                        onError={(e) => { e.currentTarget.style.display = 'none'; }}
                      />
                    ) : status === 'uploading' ? (
                      <div className="text-center p-3 space-y-2">
                        <Loader2 className="w-6 h-6 animate-spin text-primary mx-auto" />
                        <Progress value={uploadState?.progress || 0} className="h-1" />
                        <p className="text-[10px] text-muted-foreground">Uploading...</p>
                      </div>
                    ) : status === 'error' ? (
                      <div className="text-center p-3">
                        <XCircle className="w-6 h-6 text-destructive mx-auto mb-1" />
                        <p className="text-[10px] text-destructive">Failed</p>
                      </div>
                    ) : (
                      <div className="text-center p-3">
                        <ImageIcon className="w-8 h-8 text-muted-foreground/40 mx-auto mb-1" />
                        <p className="text-[10px] text-muted-foreground">No image</p>
                      </div>
                    )}

                    {/* Status badge */}
                    <div className="absolute top-1 right-1">
                      {status === 'done' && (
                        <Badge className="bg-primary text-primary-foreground text-[9px] px-1.5 py-0">
                          <CheckCircle className="w-2.5 h-2.5 mr-0.5" /> Done
                        </Badge>
                      )}
                      {status === 'has-image' && (
                        <Badge variant="secondary" className="text-[9px] px-1.5 py-0">✓</Badge>
                      )}
                    </div>
                  </div>

                  {/* Info & Upload button */}
                  <div className="p-2">
                    <p className="text-[11px] font-medium line-clamp-2 leading-tight mb-1.5">
                      {product.name}
                    </p>
                    <p className="text-[10px] text-muted-foreground mb-2">
                      {product.categories?.name || 'No category'}
                    </p>

                    <input
                      ref={el => { fileInputRefs.current[product.id] = el; }}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleSingleUpload(product.id, e)}
                    />
                    <Button
                      variant={status === 'has-image' || status === 'done' ? 'outline' : 'default'}
                      size="sm"
                      className="w-full h-7 text-[10px] gap-1"
                      disabled={status === 'uploading'}
                      onClick={() => fileInputRefs.current[product.id]?.click()}
                    >
                      {status === 'uploading' ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Upload className="w-3 h-3" />
                      )}
                      {status === 'has-image' || status === 'done' ? 'Replace' : 'Upload'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {filtered.length === 0 && !loading && (
        <Alert>
          <AlertDescription>
            No products match the current filters. Try adjusting your search or filter criteria.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};

export default BulkImageUpload;
