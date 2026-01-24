import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';

export interface Review {
  id: string;
  user_id: string;
  product_id: string;
  rating: number;
  title?: string;
  comment?: string;
  verified_purchase: boolean;
  helpful_count: number;
  created_at: string;
  updated_at: string;
}

export const useReviews = (productId?: string) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const fetchReviews = async () => {
    if (!productId) return;
    
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .eq('product_id', productId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setReviews(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch reviews');
    } finally {
      setLoading(false);
    }
  };

  // Check if user has purchased this product
  const checkVerifiedPurchase = async (): Promise<boolean> => {
    if (!user || !productId) return false;

    try {
      const { data: orders } = await supabase
        .from('orders')
        .select('items')
        .eq('user_id', user.id)
        .in('status', ['delivered', 'shipped', 'processing', 'confirmed']);

      if (!orders || orders.length === 0) return false;

      // Check if any order contains this product
      return orders.some((order) => {
        const items = order.items as any[];
        return items?.some((item) => item.id === productId);
      });
    } catch (error) {
      console.error('Error checking verified purchase:', error);
      return false;
    }
  };

  const addReview = async (reviewData: {
    rating: number;
    title?: string;
    comment?: string;
  }) => {
    if (!user) throw new Error('User must be logged in to add review');
    if (!productId) throw new Error('Product ID is required');

    // Check if this is a verified purchase
    const isVerifiedPurchase = await checkVerifiedPurchase();

    const { data, error } = await supabase
      .from('reviews')
      .insert({
        user_id: user.id,
        product_id: productId,
        verified_purchase: isVerifiedPurchase,
        ...reviewData,
      })
      .select()
      .single();

    if (error) throw error;
    
    // Refresh reviews
    await fetchReviews();
    return data;
  };

  const updateReview = async (reviewId: string, updates: {
    rating?: number;
    title?: string;
    comment?: string;
  }) => {
    if (!user) throw new Error('User must be logged in to update review');

    const { error } = await supabase
      .from('reviews')
      .update(updates)
      .eq('id', reviewId)
      .eq('user_id', user.id);

    if (error) throw error;
    await fetchReviews();
  };

  const deleteReview = async (reviewId: string) => {
    if (!user) throw new Error('User must be logged in to delete review');

    const { error } = await supabase
      .from('reviews')
      .delete()
      .eq('id', reviewId)
      .eq('user_id', user.id);

    if (error) throw error;
    await fetchReviews();
  };

  useEffect(() => {
    if (productId) {
      fetchReviews();
    }
  }, [productId]);

  return {
    reviews,
    loading,
    error,
    addReview,
    updateReview,
    deleteReview,
    fetchReviews,
  };
};