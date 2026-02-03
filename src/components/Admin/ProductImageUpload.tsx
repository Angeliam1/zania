import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from '@/hooks/use-toast';
import { 
  Upload, 
  X, 
  Image as ImageIcon, 
  Loader2, 
  CheckCircle, 
  AlertCircle,
  RotateCcw,
  Move,
  Star
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useProductImageSync } from '@/hooks/useProductImageSync';

interface ProductImage {
  id?: string;
  file?: File;
  url: string;
  path?: string;
  displayOrder: number;
  isPrimary: boolean;
  altText?: string;
  fileSize?: number;
  mimeType?: string;
  width?: number;
  height?: number;
}

interface ProductImageUploadProps {
  productId?: string;
  existingImages?: ProductImage[];
  onImagesChange: (images: ProductImage[]) => void;
  maxImages?: number;
  maxFileSizeMB?: number;
}

const ProductImageUpload: React.FC<ProductImageUploadProps> = ({
  productId,
  existingImages = [],
  onImagesChange,
  maxImages = 10,
  maxFileSizeMB = 200
}) => {
  const [images, setImages] = useState<ProductImage[]>(existingImages);
  const [uploading, setUploading] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});
  const [dragActive, setDragActive] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { setPrimaryAndSync, syncPrimaryImage } = useProductImageSync();

  // Validate that at least one image is marked as primary
  const validatePrimaryImage = useCallback((imageList: ProductImage[]): boolean => {
    if (imageList.length === 0) {
      setValidationError(null);
      return true;
    }
    const hasPrimary = imageList.some(img => img.isPrimary);
    if (!hasPrimary) {
      setValidationError('Please select a primary image for this product');
      return false;
    }
    setValidationError(null);
    return true;
  }, []);

  // Auto-assign first image as primary if none selected
  const ensureOnePrimary = useCallback((imageList: ProductImage[]): ProductImage[] => {
    if (imageList.length === 0) return imageList;
    const hasPrimary = imageList.some(img => img.isPrimary);
    if (!hasPrimary) {
      return imageList.map((img, index) => ({
        ...img,
        isPrimary: index === 0
      }));
    }
    return imageList;
  }, []);

  const updateImages = useCallback((newImages: ProductImage[]) => {
    const imagesWithPrimary = ensureOnePrimary(newImages);
    setImages(imagesWithPrimary);
    validatePrimaryImage(imagesWithPrimary);
    onImagesChange(imagesWithPrimary);
  }, [onImagesChange, ensureOnePrimary, validatePrimaryImage]);

  const handleFiles = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    
    // Validate file count
    if (images.length + fileArray.length > maxImages) {
      toast({
        title: "Too many images",
        description: `Maximum ${maxImages} images allowed. You can upload ${maxImages - images.length} more.`,
        variant: "destructive"
      });
      return;
    }

    // Validate files without compression for speed
    const validFiles = fileArray.filter(file => {
      // Check if it's an image file
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Invalid file type",
          description: `${file.name} is not a valid image file.`,
          variant: "destructive"
        });
        return false;
      }

      // Check file size (in MB)
      const fileSizeMB = file.size / (1024 * 1024);
      if (fileSizeMB > maxFileSizeMB) {
        toast({
          title: "File too large",
          description: `${file.name} exceeds ${maxFileSizeMB}MB limit.`,
          variant: "destructive"
        });
        return false;
      }

      return true;
    });

    if (validFiles.length === 0) return;

    // Create preview images directly without compression
    const newImages: ProductImage[] = validFiles.map((file, index) => ({
      file,
      url: URL.createObjectURL(file),
      displayOrder: images.length + index,
      isPrimary: images.length === 0 && index === 0,
      fileSize: file.size,
      mimeType: file.type
    }));

    updateImages([...images, ...newImages]);

    toast({
      title: "Images ready for upload",
      description: `${validFiles.length} image(s) added and ready for upload.`
    });
  };

  const uploadImage = async (image: ProductImage, index: string): Promise<string | null> => {
    if (!image.file) return null;

    try {
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.jpg`;
      const filePath = productId ? `products/${productId}/${fileName}` : `temp/${fileName}`;

      const { data, error } = await supabase.storage
        .from('product-images')
        .upload(filePath, image.file, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) throw error;

      const { data: urlData } = supabase.storage
        .from('product-images')
        .getPublicUrl(data.path);

      setUploadProgress(prev => ({ ...prev, [index]: 100 }));
      
      return urlData.publicUrl;

    } catch (error) {
      console.error('Error uploading image:', error);
      setUploadProgress(prev => ({ ...prev, [index]: 0 }));
      throw error;
    }
  };

  const handleUploadAll = async () => {
    // Check if we have a valid productId (not 'temp' or 'new')
    if (!productId || productId === 'temp' || productId === 'new') {
      toast({
        title: "Save product first",
        description: "Please save the product details before uploading images.",
        variant: "destructive"
      });
      return;
    }

    const imagesToUpload = images.filter(img => img.file && !img.id);
    if (imagesToUpload.length === 0) return;

    setUploading(true);
    
    try {
      // Upload all images
      const uploadPromises = imagesToUpload.map(async (image, index) => {
        const key = `upload-${index}`;
        setUploadProgress(prev => ({ ...prev, [key]: 0 }));
        
        // Upload to storage first
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.jpg`;
        const filePath = `products/${productId}/${fileName}`;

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

        setUploadProgress(prev => ({ ...prev, [key]: 100 }));

        // Save to database
        const { data: dbData, error: dbError } = await supabase
          .from('product_images')
          .insert({
            product_id: productId,
            image_url: urlData.publicUrl,
            image_path: uploadData.path,
            display_order: image.displayOrder,
            is_primary: image.isPrimary,
            alt_text: image.altText,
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

      const uploadedImages = await Promise.all(uploadPromises);
      
      // Update images state - mark as uploaded
      const updatedImages = images.map(img => {
        if (img.file && !img.id) {
          const uploaded = uploadedImages.find(u => u.displayOrder === img.displayOrder);
          if (uploaded) {
            // Remove the file object and update with saved data
            const { file, ...imageWithoutFile } = uploaded;
            return imageWithoutFile;
          }
        }
        return img;
      });

      updateImages(updatedImages);
      setUploadProgress({});

       // CRITICAL: ensure products.image_url matches the chosen primary
       await syncPrimaryImage(productId);

      toast({
        title: "Images uploaded successfully",
        description: `${uploadedImages.length} image(s) uploaded and saved to product.`
      });

    } catch (error) {
      console.error('Error uploading images:', error);
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload one or more images.",
        variant: "destructive"
      });
    } finally {
      setUploading(false);
    }
  };

  const removeImage = async (index: number) => {
    const image = images[index];
    
    if (image.id && productId) {
      try {
        await supabase
          .from('product_images')
          .delete()
          .eq('id', image.id);

        if (image.path) {
          await supabase.storage
            .from('product-images')
            .remove([image.path]);
        }
      } catch (error) {
        console.error('Error removing image:', error);
      }
    }

    if (image.url.startsWith('blob:')) {
      URL.revokeObjectURL(image.url);
    }

    const newImages = images.filter((_, i) => i !== index);
    updateImages(newImages);

    // Keep products.image_url consistent after deletes
    if (productId && productId !== 'temp' && productId !== 'new') {
      await syncPrimaryImage(productId);
    }
  };

  const setPrimaryImage = async (index: number) => {
    const image = images[index];
    
    // Update local state immediately
    const newImages = images.map((img, i) => ({
      ...img,
      isPrimary: i === index
    }));
    updateImages(newImages);
    setValidationError(null);
    
    // If image is saved in database, update is_primary flag and sync
    if (image.id && productId && productId !== 'temp' && productId !== 'new') {
      const success = await setPrimaryAndSync(productId, image.id, image.url);
      
      if (success) {
        toast({
          title: "Primary image updated",
          description: "The primary image has been synced across all product listings."
        });
      }
    }
  };

  // Check if we can save (has primary image)
  const canSave = useCallback((): boolean => {
    if (images.length === 0) return true; // No images is valid
    return images.some(img => img.isPrimary);
  }, [images]);

  // Get the current primary image URL
  const getPrimaryImageUrl = useCallback((): string | null => {
    const primary = images.find(img => img.isPrimary);
    return primary?.url || images[0]?.url || null;
  }, [images]);

  const moveImage = (fromIndex: number, toIndex: number) => {
    const newImages = [...images];
    const [removed] = newImages.splice(fromIndex, 1);
    newImages.splice(toIndex, 0, removed);
    
    // Update display order
    newImages.forEach((img, index) => {
      img.displayOrder = index;
    });
    
    updateImages(newImages);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    
    if (e.dataTransfer.files) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
  };

  return (
    <div className="space-y-6">
      {/* Validation Warning */}
      {validationError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{validationError}</AlertDescription>
        </Alert>
      )}

      {/* Primary Image Info */}
      {images.length > 0 && (
        <Alert className="border-primary/20 bg-primary/5">
          <Star className="h-4 w-4 text-primary" />
          <AlertDescription>
            <strong>Tip:</strong> Click the star icon on any image to set it as the primary image. 
            The primary image will appear on all product listings and cards.
          </AlertDescription>
        </Alert>
      )}

      {/* Upload Area */}
      <Card 
        className={`border-2 border-dashed transition-colors ${
          dragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/30'
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <CardContent className="p-8 text-center">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && handleFiles(e.target.files)}
          />
          
          {compressing ? (
            <div className="space-y-4">
              <Loader2 className="w-12 h-12 mx-auto animate-spin text-primary" />
              <p className="text-lg font-medium">Compressing images...</p>
              <p className="text-sm text-muted-foreground">This may take a moment for large files</p>
            </div>
          ) : (
            <div className="space-y-4">
              <ImageIcon className="w-16 h-16 mx-auto text-muted-foreground" />
              <div>
                <h3 className="text-lg font-medium">Upload Product Images</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Drag and drop images here, or click to select files
                </p>
                <p className="text-xs text-muted-foreground/70 mt-2">
                  Supports: JPEG, PNG, WebP • Max: {maxFileSizeMB}MB per file • Up to {maxImages} images
                </p>
              </div>
              <Button 
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={images.length >= maxImages}
              >
                <Upload className="w-4 h-4 mr-2" />
                Select Images
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Images Grid */}
      {images.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-medium">
              Product Images ({images.length}/{maxImages})
            </h4>
            {images.some(img => img.file && !img.id) && (
              <Button 
                onClick={handleUploadAll}
                disabled={uploading}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {uploading ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Upload className="w-4 h-4 mr-2" />
                )}
                Upload All
              </Button>
            )}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {images.map((image, index) => (
              <Card key={`image-${index}`} className={`relative group ${image.isPrimary ? 'ring-2 ring-primary' : ''}`}>
                <CardContent className="p-2">
                  <div className="relative aspect-square">
                    <img
                      src={image.url}
                      alt={image.altText || `Product image ${index + 1}`}
                      className="w-full h-full object-cover rounded"
                    />
                    
                    {/* Image Status */}
                    <div className="absolute top-2 left-2">
                      {image.id ? (
                        <Badge variant="default" className="bg-success text-success-foreground">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Saved
                        </Badge>
                      ) : (
                        <Badge variant="secondary">
                          <AlertCircle className="w-3 h-3 mr-1" />
                          Pending
                        </Badge>
                      )}
                    </div>

                    {/* Primary Badge */}
                    {image.isPrimary && (
                      <Badge className="absolute top-2 right-2 bg-primary text-primary-foreground">
                        <Star className="w-3 h-3 mr-1 fill-current" />
                        Primary
                      </Badge>
                    )}

                    {/* Controls */}
                    <div className="absolute inset-0 bg-background/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2">
                      <Button
                        size="sm"
                        variant={image.isPrimary ? "secondary" : "default"}
                        onClick={() => setPrimaryImage(index)}
                        disabled={image.isPrimary}
                        title="Set as primary image"
                      >
                        <Star className={`w-3 h-3 ${image.isPrimary ? '' : 'mr-1'}`} />
                        {!image.isPrimary && 'Set Primary'}
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => removeImage(index)}
                        title="Remove image"
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>

                    {/* Upload Progress */}
                    {uploadProgress[`upload-${index}`] !== undefined && (
                      <div className="absolute bottom-2 left-2 right-2">
                        <Progress 
                          value={uploadProgress[`upload-${index}`]} 
                          className="h-2"
                        />
                      </div>
                    )}
                  </div>

                  {/* Image Info */}
                  <div className="mt-2 space-y-1">
                     <p className="text-xs text-muted-foreground">
                       {image.fileSize ? `${(image.fileSize / (1024 * 1024)).toFixed(2)} MB` : 'Unknown size'}
                    </p>
                    {image.width && image.height && (
                      <p className="text-xs text-muted-foreground/70">
                        {image.width} × {image.height}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductImageUpload;