import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';

export interface WishlistNotification {
  id: string;
  user_id: string;
  product_id: string;
  notification_type: 'price_drop' | 'back_in_stock';
  original_price: number | null;
  new_price: number | null;
  is_read: boolean;
  created_at: string;
  product?: {
    id: string;
    name: string;
    price: number;
    image_url: string | null;
    stock_quantity: number;
  };
}

export const useWishlistNotifications = () => {
  const [notifications, setNotifications] = useState<WishlistNotification[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const fetchNotifications = async () => {
    if (!user) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const { data, error: fetchError } = await supabase
        .from('wishlist_notifications')
        .select(`
          *,
          products (
            id,
            name,
            price,
            image_url,
            stock_quantity
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      
      setNotifications((data || []).map(item => ({
        ...item,
        product: item.products
      })) as WishlistNotification[]);
    } catch (err) {
      console.error('Error fetching wishlist notifications:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch notifications');
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId: string) => {
    const { error } = await supabase
      .from('wishlist_notifications')
      .update({ is_read: true })
      .eq('id', notificationId);

    if (error) throw error;
    
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId 
          ? { ...notif, is_read: true }
          : notif
      )
    );
  };

  const markAllAsRead = async () => {
    if (!user) return;

    const { error } = await supabase
      .from('wishlist_notifications')
      .update({ is_read: true })
      .eq('user_id', user.id)
      .eq('is_read', false);

    if (error) throw error;
    
    setNotifications(prev => 
      prev.map(notif => ({ ...notif, is_read: true }))
    );
  };

  const dismissNotification = async (notificationId: string) => {
    const { error } = await supabase
      .from('wishlist_notifications')
      .delete()
      .eq('id', notificationId);

    if (error) throw error;
    
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
  };

  const clearAllNotifications = async () => {
    if (!user) return;

    const { error } = await supabase
      .from('wishlist_notifications')
      .delete()
      .eq('user_id', user.id);

    if (error) throw error;
    
    setNotifications([]);
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  // Subscribe to realtime updates
  useEffect(() => {
    if (!user) return;

    fetchNotifications();

    const channel = supabase
      .channel('wishlist_notifications_changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'wishlist_notifications',
          filter: `user_id=eq.${user.id}`
        },
        () => {
          fetchNotifications();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  return {
    notifications,
    loading,
    error,
    unreadCount,
    markAsRead,
    markAllAsRead,
    dismissNotification,
    clearAllNotifications,
    refetch: fetchNotifications,
  };
};
