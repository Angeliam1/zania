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
  user_profile?: {
    first_name: string;
    last_name: string;
  };
}

export const useReviews = (productId?: string) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const fetchReviews = async () => {
    if (!productId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const { data, error: fetchError } = await supabase
        .from('reviews')
        .select('*')
        .eq('product_id', productId)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      
      // Fetch user profiles separately
      const userIds = data?.map(review => review.user_id) || [];
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, first_name, last_name')
        .in('id', userIds);
      
      const formattedReviews = data?.map(review => ({
        ...review,
        user_profile: profiles?.find(profile => profile.id === review.user_id) ? {
          first_name: profiles.find(profile => profile.id === review.user_id)!.first_name,
          last_name: profiles.find(profile => profile.id === review.user_id)!.last_name
        } : undefined
      })) || [];
      
      setReviews(formattedReviews);
    } catch (err) {
      console.error('Error fetching reviews:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch reviews');
    } finally {
      setLoading(false);
    }
  };

  const createReview = async (reviewData: {
    product_id: string;
    rating: number;
    title?: string;
    comment?: string;
  }) => {
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('reviews')
      .insert({
        user_id: user.id,
        ...reviewData,
      })
      .select()
      .single();

    if (error) throw error;
    
    // Refresh reviews after creating
    fetchReviews();
    return data;
  };

  const updateReview = async (reviewId: string, updates: {
    rating?: number;
    title?: string;
    comment?: string;
  }) => {
    const { data, error } = await supabase
      .from('reviews')
      .update(updates)
      .eq('id', reviewId)
      .select()
      .single();

    if (error) throw error;
    
    // Refresh reviews after updating
    fetchReviews();
    return data;
  };

  const deleteReview = async (reviewId: string) => {
    const { error } = await supabase
      .from('reviews')
      .delete()
      .eq('id', reviewId);

    if (error) throw error;
    
    // Refresh reviews after deleting
    fetchReviews();
  };

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  return {
    reviews,
    loading,
    error,
    createReview,
    updateReview,
    deleteReview,
    refetch: fetchReviews,
  };
};