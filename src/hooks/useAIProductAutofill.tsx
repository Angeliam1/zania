import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface AIProductData {
  description: string;
  suggested_price: number;
  suggested_old_price?: number;
  suggested_cost?: number;
  features: string[];
  specs: Record<string, string>;
  tags: string[];
  brand: string;
  warranty?: string;
  weight?: number;
  dimensions?: string;
}

export const useAIProductAutofill = () => {
  const [isGenerating, setIsGenerating] = useState(false);

  const generateProductData = async (productName: string, category?: string): Promise<AIProductData | null> => {
    if (!productName || productName.trim().length < 2) {
      toast({ title: 'Enter a product name first', description: 'Type at least 2 characters to use AI autofill', variant: 'destructive' });
      return null;
    }

    setIsGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke('ai-product-autofill', {
        body: { productName: productName.trim(), category },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      toast({ title: '✨ AI data generated!', description: 'Review and adjust the auto-filled fields' });
      return data.data as AIProductData;
    } catch (err: any) {
      console.error('AI autofill error:', err);
      toast({ title: 'AI generation failed', description: err.message || 'Please try again', variant: 'destructive' });
      return null;
    } finally {
      setIsGenerating(false);
    }
  };

  return { generateProductData, isGenerating };
};

export const useAIImageEnhance = () => {
  const [isEnhancing, setIsEnhancing] = useState(false);

  const enhanceImage = async (imageUrl: string, action: 'remove-background' | 'enhance' | 'studio' = 'enhance'): Promise<{ enhancedUrl: string; storagePath: string } | null> => {
    setIsEnhancing(true);
    try {
      const { data, error } = await supabase.functions.invoke('ai-image-enhance', {
        body: { imageUrl, action },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      const actionLabels = { 'remove-background': 'Background removed', 'enhance': 'Image enhanced', 'studio': 'Studio shot created' };
      toast({ title: `✨ ${actionLabels[action]}!`, description: 'The enhanced image has been saved' });
      return { enhancedUrl: data.enhancedUrl, storagePath: data.storagePath };
    } catch (err: any) {
      console.error('AI image enhance error:', err);
      toast({ title: 'Image enhancement failed', description: err.message || 'Please try again', variant: 'destructive' });
      return null;
    } finally {
      setIsEnhancing(false);
    }
  };

  return { enhanceImage, isEnhancing };
};
