import { supabase } from '@/integrations/supabase/client';

/**
 * Stock operations — READ-ONLY from client side.
 * All stock WRITES are handled atomically by create_order_atomic().
 * Do NOT add client-side stock update/restore functions here.
 */
export const useStockSync = () => {
  const checkStockAvailability = async (items: Array<{ id: string; quantity: number }>) => {
    const checks = await Promise.all(
      items.map(async (item) => {
        const { data, error } = await supabase
          .from('products')
          .select('id, name, stock_quantity')
          .eq('id', item.id)
          .single();

        if (error || !data) {
          return { id: item.id, available: false, reason: 'Product not found' };
        }

        if (data.stock_quantity < item.quantity) {
          return {
            id: item.id,
            name: data.name,
            available: false,
            requested: item.quantity,
            inStock: data.stock_quantity,
            reason: `Only ${data.stock_quantity} available`
          };
        }

        return { id: item.id, available: true };
      })
    );

    const unavailable = checks.filter((c) => !c.available);
    return {
      allAvailable: unavailable.length === 0,
      unavailableItems: unavailable
    };
  };

  return {
    checkStockAvailability
  };
};
