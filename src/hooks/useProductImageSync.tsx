import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

/**
 * Hook to handle product image synchronization
 * Ensures primary image is always synced to products.image_url
 */
export const useProductImageSync = () => {
  const queryClient = useQueryClient();

  /**
   * Syncs the primary image from product_images to products.image_url
   * Should be called after any image update operation
   */
  const syncPrimaryImage = useCallback(async (productId: string): Promise<string | null> => {
    try {
      // Fetch all images for the product
      const { data: images, error: fetchError } = await supabase
        .from('product_images')
        .select('id, image_url, is_primary, display_order')
        .eq('product_id', productId)
        .order('display_order');

      if (fetchError) {
        console.error('Error fetching product images:', fetchError);
        return null;
      }

      if (!images || images.length === 0) {
        // No images - clear the product image_url
        await supabase
          .from('products')
          .update({ image_url: null })
          .eq('id', productId);
        return null;
      }

      // Find primary image or use first image as fallback
      let primaryImage = images.find(img => img.is_primary);
      
      if (!primaryImage) {
        // No primary image set - auto-assign first image as primary
        primaryImage = images[0];
        
        await supabase
          .from('product_images')
          .update({ is_primary: true })
          .eq('id', primaryImage.id);
        
        console.log(`Auto-assigned first image as primary for product ${productId}`);
      }

      // Update the product's main image_url
      const { error: updateError } = await supabase
        .from('products')
        .update({ image_url: primaryImage.image_url })
        .eq('id', productId);

      if (updateError) {
        console.error('Error updating product image_url:', updateError);
        return null;
      }

      // Ensure all product listings refetch immediately
      queryClient.invalidateQueries({ queryKey: ['products'] });

      return primaryImage.image_url;
    } catch (error) {
      console.error('Error syncing primary image:', error);
      return null;
    }
  }, [queryClient]);

  /**
   * Sets a specific image as primary and syncs to products table
   */
  const setPrimaryAndSync = useCallback(async (
    productId: string, 
    imageId: string,
    imageUrl: string
  ): Promise<boolean> => {
    try {
      // Reset all images to non-primary
      const { error: resetError } = await supabase
        .from('product_images')
        .update({ is_primary: false })
        .eq('product_id', productId);

      if (resetError) throw resetError;

      // Set the selected image as primary
      const { error: setPrimaryError } = await supabase
        .from('product_images')
        .update({ is_primary: true })
        .eq('id', imageId);

      if (setPrimaryError) throw setPrimaryError;

      // Update product's main image_url immediately
      const { error: updateProductError } = await supabase
        .from('products')
        .update({ image_url: imageUrl })
        .eq('id', productId);

      if (updateProductError) throw updateProductError;

      // Ensure all product listings refetch immediately
      queryClient.invalidateQueries({ queryKey: ['products'] });

      return true;
    } catch (error) {
      console.error('Error setting primary image:', error);
      toast({
        title: "Error",
        description: "Failed to update primary image",
        variant: "destructive"
      });
      return false;
    }
  }, [queryClient]);

  /**
   * Validates that a product has at least one image with one marked as primary
   */
  const validateProductImages = useCallback(async (productId: string): Promise<{
    isValid: boolean;
    hasImages: boolean;
    hasPrimary: boolean;
    imageCount: number;
  }> => {
    try {
      const { data: images, error } = await supabase
        .from('product_images')
        .select('id, is_primary')
        .eq('product_id', productId);

      if (error) throw error;

      const hasImages = images && images.length > 0;
      const hasPrimary = images?.some(img => img.is_primary) || false;

      return {
        isValid: hasImages && hasPrimary,
        hasImages,
        hasPrimary,
        imageCount: images?.length || 0
      };
    } catch (error) {
      console.error('Error validating product images:', error);
      return {
        isValid: false,
        hasImages: false,
        hasPrimary: false,
        imageCount: 0
      };
    }
  }, []);

  /**
   * Ensures product has a valid primary image, auto-fixing if needed
   */
  const ensurePrimaryImage = useCallback(async (productId: string): Promise<boolean> => {
    const validation = await validateProductImages(productId);
    
    if (!validation.hasImages) {
      return false; // No images to set as primary
    }

    if (!validation.hasPrimary) {
      // Auto-assign first image as primary
      const syncedUrl = await syncPrimaryImage(productId);
      return syncedUrl !== null;
    }

    // Already has primary, just sync to ensure consistency
    await syncPrimaryImage(productId);
    return true;
  }, [validateProductImages, syncPrimaryImage]);

  return {
    syncPrimaryImage,
    setPrimaryAndSync,
    validateProductImages,
    ensurePrimaryImage
  };
};
