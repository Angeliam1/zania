import { useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';

/**
 * Syncs cart state to abandoned_carts table for logged-in users.
 * This enables server-side abandoned cart recovery emails.
 */
export const useCartSync = () => {
  const { user } = useAuth();
  const { state: cartState } = useCart();

  const syncCart = useCallback(async () => {
    if (!user?.id || cartState.items.length === 0) {
      // If cart is empty, delete abandoned cart record
      if (user?.id) {
        await supabase
          .from('abandoned_carts')
          .delete()
          .eq('user_id', user.id);
      }
      return;
    }

    const items = cartState.items.map(item => ({
      id: item.product.id,
      name: item.product.name,
      price: item.product.price,
      quantity: item.quantity,
      image: item.product.image,
    }));

    const { data: existing } = await supabase
      .from('abandoned_carts')
      .select('id')
      .eq('user_id', user.id)
      .limit(1);

    if (existing && existing.length > 0) {
      await supabase
        .from('abandoned_carts')
        .update({
          items,
          cart_total: cartState.total,
          last_updated: new Date().toISOString(),
          recovery_email_sent: false,
          email: user.email,
        })
        .eq('user_id', user.id);
    } else {
      await supabase
        .from('abandoned_carts')
        .insert({
          user_id: user.id,
          email: user.email,
          items,
          cart_total: cartState.total,
        });
    }
  }, [user, cartState.items, cartState.total]);

  // Sync cart on changes (debounced)
  useEffect(() => {
    const timer = setTimeout(syncCart, 3000); // 3s debounce
    return () => clearTimeout(timer);
  }, [syncCart]);
};
