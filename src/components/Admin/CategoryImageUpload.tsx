import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { Upload, X, Image } from 'lucide-react';
import { Category } from '@/hooks/useCategories';

interface CategoryImageUploadProps {
  categories: Category[];
  onCategoryUpdate: () => void;
}

const CategoryImageUpload = ({ categories, onCategoryUpdate }: CategoryImageUploadProps) => {
  const [uploading, setUploading] = useState<string | null>(null);
  const { toast } = useToast();

  const handleImageUpload = async (categoryId: string, file: File) => {
    try {
      setUploading(categoryId);

      // Validate file
      if (!file.type.startsWith('image/')) {
        throw new Error('Please select an image file');
      }

      if (file.size > 5 * 1024 * 1024) {
        throw new Error('Image size must be less than 5MB');
      }

      // Create unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `${categoryId}-${Date.now()}.${fileExt}`;
      const filePath = `categories/${fileName}`;

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('category-images')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true
        });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('category-images')
        .getPublicUrl(filePath);

      // Update category in database
      const { error: updateError } = await supabase
        .from('categories')
        .update({
          image_url: publicUrl,
          image_path: filePath
        })
        .eq('id', categoryId);

      if (updateError) throw updateError;

      toast({
        title: "Success",
        description: "Category image uploaded successfully!",
      });

      onCategoryUpdate();
    } catch (error: any) {
      console.error('Error uploading image:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to upload image",
        variant: "destructive",
      });
    } finally {
      setUploading(null);
    }
  };

  const handleRemoveImage = async (categoryId: string, imagePath?: string) => {
    try {
      setUploading(categoryId);

      // Remove from storage if path exists
      if (imagePath) {
        await supabase.storage
          .from('category-images')
          .remove([imagePath]);
      }

      // Update category in database
      const { error } = await supabase
        .from('categories')
        .update({
          image_url: null,
          image_path: null
        })
        .eq('id', categoryId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Category image removed successfully!",
      });

      onCategoryUpdate();
    } catch (error: any) {
      console.error('Error removing image:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to remove image",
        variant: "destructive",
      });
    } finally {
      setUploading(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Category Image Management</h2>
        <p className="text-gray-600">Upload clean images for each category without any color overlays</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category) => (
          <Card key={category.id} className="overflow-hidden">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">{category.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Current Image Preview */}
              {category.image_url ? (
                <div className="relative">
                  <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
                    <img
                      src={category.image_url}
                      alt={category.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <Button
                    size="sm"
                    variant="destructive"
                    className="absolute top-2 right-2"
                    onClick={() => handleRemoveImage(category.id, category.image_path)}
                    disabled={uploading === category.id}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
                  <div className="text-center">
                    <Image className="mx-auto h-12 w-12 text-gray-400" />
                    <p className="mt-2 text-sm text-gray-500">No image uploaded</p>
                  </div>
                </div>
              )}

              {/* Upload Input */}
              <div className="space-y-2">
                <Label htmlFor={`image-${category.id}`}>Upload Image</Label>
                <Input
                  id={`image-${category.id}`}
                  type="file"
                  accept="image/*"
                  disabled={uploading === category.id}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      handleImageUpload(category.id, file);
                    }
                  }}
                />
              </div>

              {/* Upload Button */}
              <Button
                className="w-full"
                variant={category.image_url ? "outline" : "default"}
                disabled={uploading === category.id}
                onClick={() => {
                  const input = document.getElementById(`image-${category.id}`) as HTMLInputElement;
                  input?.click();
                }}
              >
                {uploading === category.id ? (
                  "Uploading..."
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" />
                    {category.image_url ? "Replace Image" : "Upload Image"}
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default CategoryImageUpload;