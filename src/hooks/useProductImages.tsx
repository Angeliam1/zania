import React from 'react';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { supabase } from '@/integrations/supabase/client';

interface ProductImage {
  id: string;
  product_id: string;
  image_url: string;
  image_path: string;
  display_order: number;
  is_primary: boolean;
  alt_text?: string;
  file_size?: number;
  mime_type?: string;
  width?: number;
  height?: number;
}

export const useProductImages = (productId?: string) => {
  const [images, setImages] = React.useState<ProductImage[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const fetchImages = React.useCallback(async () => {
    if (!productId) {
      setImages([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('product_images')
        .select('*')
        .eq('product_id', productId)
        .order('display_order');

      if (fetchError) throw fetchError;

      setImages(data || []);
    } catch (err) {
      console.error('Error fetching product images:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch images');
    } finally {
      setLoading(false);
    }
  }, [productId]);

  React.useEffect(() => {
    fetchImages();
  }, [fetchImages]);

  const addImage = async (imageData: Omit<ProductImage, 'id'>) => {
    try {
      const { data, error } = await supabase
        .from('product_images')
        .insert(imageData)
        .select()
        .single();

      if (error) throw error;

      setImages(prev => [...prev, data].sort((a, b) => a.display_order - b.display_order));
      return data;
    } catch (err) {
      console.error('Error adding image:', err);
      throw err;
    }
  };

  const updateImage = async (id: string, updates: Partial<ProductImage>) => {
    try {
      const { data, error } = await supabase
        .from('product_images')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      setImages(prev => prev.map(img => img.id === id ? data : img));
      return data;
    } catch (err) {
      console.error('Error updating image:', err);
      throw err;
    }
  };

  const removeImage = async (id: string) => {
    try {
      const image = images.find(img => img.id === id);
      if (!image) return;

      // Delete from database
      const { error } = await supabase
        .from('product_images')
        .delete()
        .eq('id', id);

      if (error) throw error;

      // Delete from storage
      if (image.image_path) {
        await supabase.storage
          .from('product-images')
          .remove([image.image_path]);
      }

      setImages(prev => prev.filter(img => img.id !== id));
    } catch (err) {
      console.error('Error removing image:', err);
      throw err;
    }
  };

  const reorderImages = async (newOrder: { id: string; display_order: number }[]) => {
    try {
      const updates = newOrder.map(({ id, display_order }) => ({
        id,
        display_order
      }));

      for (const update of updates) {
        await supabase
          .from('product_images')
          .update({ display_order: update.display_order })
          .eq('id', update.id);
      }

      setImages(prev => 
        prev.map(img => {
          const update = updates.find(u => u.id === img.id);
          return update ? { ...img, display_order: update.display_order } : img;
        }).sort((a, b) => a.display_order - b.display_order)
      );
    } catch (err) {
      console.error('Error reordering images:', err);
      throw err;
    }
  };

  const setPrimaryImage = async (id: string) => {
    try {
      // First, set all images to non-primary
      await supabase
        .from('product_images')
        .update({ is_primary: false })
        .eq('product_id', productId);

      // Then set the selected image as primary
      await supabase
        .from('product_images')
        .update({ is_primary: true })
        .eq('id', id);

      setImages(prev => prev.map(img => ({
        ...img,
        is_primary: img.id === id
      })));
    } catch (err) {
      console.error('Error setting primary image:', err);
      throw err;
    }
  };

  return {
    images,
    loading,
    error,
    refetch: fetchImages,
    addImage,
    updateImage,
    removeImage,
    reorderImages,
    setPrimaryImage
  };
};