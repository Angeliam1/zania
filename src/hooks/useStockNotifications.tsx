import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { toast } from '@/hooks/use-toast';

export const useStockNotifications = () => {
  const { user } = useAuth();

  /**
   * Subscribe to back-in-stock notifications for a product
   */
  const subscribeToBackInStock = async (productId: string, productName: string) => {
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please login to get notified when this item is back in stock.",
        variant: "destructive",
      });
      return false;
    }

    try {
      // Check if already subscribed via wishlist
      const { data: existingWishlist } = await supabase
        .from('wishlist')
        .select('id, notify_back_in_stock')
        .eq('user_id', user.id)
        .eq('product_id', productId)
        .single();

      if (existingWishlist) {
        // Update existing wishlist entry to enable notifications
        if (!existingWishlist.notify_back_in_stock) {
          await supabase
            .from('wishlist')
            .update({ notify_back_in_stock: true })
            .eq('id', existingWishlist.id);
        }
        
        toast({
          title: "You'll be notified! 🔔",
          description: `We'll let you know when ${productName} is back in stock.`,
        });
        return true;
      }

      // Add to wishlist with back-in-stock notifications enabled
      const { error } = await supabase
        .from('wishlist')
        .insert({
          user_id: user.id,
          product_id: productId,
          notify_back_in_stock: true,
          notify_price_drop: false,
        });

      if (error) throw error;

      toast({
        title: "You'll be notified! 🔔",
        description: `We'll let you know when ${productName} is back in stock.`,
      });
      return true;
    } catch (error) {
      console.error('Error subscribing to stock notifications:', error);
      toast({
        title: "Something went wrong",
        description: "Couldn't set up notifications. Please try again.",
        variant: "destructive",
      });
      return false;
    }
  };

  /**
   * Check if user is subscribed to back-in-stock notifications for a product
   */
  const isSubscribedToBackInStock = async (productId: string): Promise<boolean> => {
    if (!user) return false;

    const { data } = await supabase
      .from('wishlist')
      .select('notify_back_in_stock')
      .eq('user_id', user.id)
      .eq('product_id', productId)
      .single();

    return data?.notify_back_in_stock ?? false;
  };

  return {
    subscribeToBackInStock,
    isSubscribedToBackInStock,
  };
};
