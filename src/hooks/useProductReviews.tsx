import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';

export interface ProductReview {
  id: string;
  product_id: string;
  user_id: string;
  order_id: string;
  rating: number;
  comment: string | null;
  verified_purchase: boolean;
  created_at: string;
}

export interface ProductRatingStats {
  avg_rating: number;
  review_count: number;
}

export const useProductReviews = (productId?: string) => {
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [stats, setStats] = useState<ProductRatingStats>({ avg_rating: 0, review_count: 0 });
  const [loading, setLoading] = useState(true);
  const [canReview, setCanReview] = useState(false);
  const [eligibleOrders, setEligibleOrders] = useState<{ id: string; order_number: string }[]>([]);
  const { user } = useAuth();

  const fetchReviews = async () => {
    if (!productId) return;
    try {
      setLoading(true);

      // Fetch reviews
      const { data: reviewsData } = await supabase
        .from('product_reviews')
        .select('*')
        .eq('product_id', productId)
        .order('created_at', { ascending: false });

      setReviews(reviewsData || []);

      // Fetch aggregated stats
      const { data: statsData } = await supabase
        .from('product_rating_stats')
        .select('*')
        .eq('product_id', productId)
        .maybeSingle();

      if (statsData) {
        setStats({
          avg_rating: Number(statsData.avg_rating) || 0,
          review_count: Number(statsData.review_count) || 0,
        });
      } else {
        setStats({ avg_rating: 0, review_count: 0 });
      }
    } catch (err) {
      console.error('Failed to fetch reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  // Check if current user can review this product
  const checkEligibility = async () => {
    if (!user || !productId) {
      setCanReview(false);
      setEligibleOrders([]);
      return;
    }

    try {
      // Get user's orders that contain this product and are confirmed/delivered
      const { data: orderItems } = await supabase
        .from('order_items')
        .select('order_id')
        .eq('product_id', productId);

      if (!orderItems || orderItems.length === 0) {
        setCanReview(false);
        setEligibleOrders([]);
        return;
      }

      const orderIds = orderItems.map(oi => oi.order_id);

      const { data: orders } = await supabase
        .from('orders')
        .select('id, order_number')
        .eq('user_id', user.id)
        .in('id', orderIds)
        .in('status', ['confirmed', 'delivered', 'shipped', 'processing']);

      if (!orders || orders.length === 0) {
        setCanReview(false);
        setEligibleOrders([]);
        return;
      }

      // Check which orders haven't been reviewed yet
      const { data: existingReviews } = await supabase
        .from('product_reviews')
        .select('order_id')
        .eq('product_id', productId)
        .eq('user_id', user.id);

      const reviewedOrderIds = new Set((existingReviews || []).map(r => r.order_id));
      const unreviewedOrders = orders.filter(o => !reviewedOrderIds.has(o.id));

      setCanReview(unreviewedOrders.length > 0);
      setEligibleOrders(unreviewedOrders);
    } catch {
      setCanReview(false);
      setEligibleOrders([]);
    }
  };

  const submitReview = async (data: { order_id: string; rating: number; comment?: string }) => {
    if (!user || !productId) throw new Error('Must be logged in');

    const { error } = await supabase
      .from('product_reviews')
      .insert([{
        product_id: productId,
        user_id: user.id,
        order_id: data.order_id,
        rating: data.rating,
        comment: data.comment || null,
      }]);

    if (error) throw error;

    await fetchReviews();
    await checkEligibility();
  };

  useEffect(() => {
    if (productId) {
      fetchReviews();
      checkEligibility();
    }
  }, [productId, user?.id]);

  return {
    reviews,
    stats,
    loading,
    canReview,
    eligibleOrders,
    submitReview,
    fetchReviews,
  };
};
