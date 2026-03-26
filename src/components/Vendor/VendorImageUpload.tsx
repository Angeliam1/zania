import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import { Upload, X, Star, Loader2, Camera, ImageIcon } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface UploadedImage {
  file?: File;
  url: string;
  storagePath?: string;
  isPrimary: boolean;
}

interface VendorImageUploadProps {
  productId?: string;
  images: UploadedImage[];
  onImagesChange: (images: UploadedImage[]) => void;
  maxImages?: number;
}

const VendorImageUpload: React.FC<VendorImageUploadProps> = ({
  productId,
  images,
  onImagesChange,
  maxImages = 8,
}) => {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const arr = Array.from(files);
    if (images.length + arr.length > maxImages) {
      toast({ title: `Max ${maxImages} images`, variant: 'destructive' });
      return;
    }
    const valid = arr.filter(f => {
      if (!f.type.startsWith('image/')) {
        toast({ title: `${f.name} is not an image`, variant: 'destructive' });
        return false;
      }
      if (f.size > 10 * 1024 * 1024) {
        toast({ title: `${f.name} exceeds 10MB`, variant: 'destructive' });
        return false;
      }
      return true;
    });
    if (!valid.length) return;

    const newImages: UploadedImage[] = valid.map(f => ({
      file: f,
      url: URL.createObjectURL(f),
      isPrimary: images.length === 0 && valid.indexOf(f) === 0,
    }));
    onImagesChange([...images, ...newImages]);
  };

  const removeImage = (idx: number) => {
    const img = images[idx];
    if (img.url.startsWith('blob:')) URL.revokeObjectURL(img.url);
    const next = images.filter((_, i) => i !== idx);
    // Ensure primary
    if (next.length > 0 && !next.some(i => i.isPrimary)) {
      next[0].isPrimary = true;
    }
    onImagesChange(next);
  };

  const setPrimary = (idx: number) => {
    onImagesChange(images.map((img, i) => ({ ...img, isPrimary: i === idx })));
  };

  // Upload all pending files to storage & save to product_images
  const uploadAll = async (targetProductId: string): Promise<string | null> => {
    const pending = images.filter(i => i.file);
    if (!pending.length) {
      const primary = images.find(i => i.isPrimary);
      return primary?.url || images[0]?.url || null;
    }

    setUploading(true);
    let primaryUrl: string | null = null;

    try {
      for (let i = 0; i < images.length; i++) {
        const img = images[i];
        if (!img.file) {
          if (img.isPrimary) primaryUrl = img.url;
          continue;
        }

        const ext = img.file.name.split('.').pop() || 'jpg';
        const path = `products/${targetProductId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

        const { data, error } = await supabase.storage
          .from('product-images')
          .upload(path, img.file, { cacheControl: '3600' });

        if (error) throw error;

        const { data: urlData } = supabase.storage
          .from('product-images')
          .getPublicUrl(data.path);

        const publicUrl = urlData.publicUrl;

        await supabase.from('product_images').insert({
          product_id: targetProductId,
          image_url: publicUrl,
          image_path: data.path,
          display_order: i,
          is_primary: img.isPrimary,
        });

        if (img.isPrimary) primaryUrl = publicUrl;

        // Update local state
        images[i] = { url: publicUrl, storagePath: data.path, isPrimary: img.isPrimary };
      }

      onImagesChange([...images]);
      return primaryUrl;
    } catch (err: any) {
      console.error('Upload error:', err);
      toast({ title: 'Image upload failed', description: err.message, variant: 'destructive' });
      return null;
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold">Product Images ({images.length}/{maxImages})</span>
        {uploading && <Loader2 className="w-4 h-4 animate-spin text-primary" />}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={e => handleFiles(e.target.files)}
      />

      {/* Image grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {images.map((img, i) => (
            <div
              key={i}
              className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                img.isPrimary ? 'border-primary shadow-md' : 'border-border/30'
              }`}
            >
              <img src={img.url} alt="" className="w-full h-full object-cover" />
              {img.isPrimary && (
                <Badge className="absolute top-1 left-1 bg-primary text-primary-foreground text-[10px] px-1.5 py-0.5">
                  <Star className="w-2.5 h-2.5 mr-0.5 fill-current" /> Main
                </Badge>
              )}
              {img.file && (
                <div className="absolute top-1 right-7 w-2 h-2 bg-warning rounded-full" title="Not yet uploaded" />
              )}
              <button
                type="button"
                onClick={() => removeImage(i)}
                className="absolute top-1 right-1 w-5 h-5 bg-destructive/90 text-destructive-foreground rounded-full flex items-center justify-center"
              >
                <X className="w-3 h-3" />
              </button>
              {!img.isPrimary && (
                <button
                  type="button"
                  onClick={() => setPrimary(i)}
                  className="absolute bottom-1 left-1 bg-card/80 backdrop-blur-sm rounded-md px-1.5 py-0.5 text-[10px] font-medium text-foreground hover:bg-card"
                >
                  Set main
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Upload buttons */}
      {images.length < maxImages && (
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="flex-1 h-10 rounded-xl text-xs"
            onClick={() => fileInputRef.current?.click()}
          >
            <ImageIcon className="w-3.5 h-3.5 mr-1.5" />
            Gallery
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="flex-1 h-10 rounded-xl text-xs"
            onClick={() => {
              if (fileInputRef.current) {
                fileInputRef.current.setAttribute('capture', 'environment');
                fileInputRef.current.click();
                setTimeout(() => fileInputRef.current?.removeAttribute('capture'), 100);
              }
            }}
          >
            <Camera className="w-3.5 h-3.5 mr-1.5" />
            Camera
          </Button>
        </div>
      )}
    </div>
  );
};

export default VendorImageUpload;
export type { UploadedImage };
