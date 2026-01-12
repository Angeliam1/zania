import { supabase } from '@/integrations/supabase/client';

export const useStockSync = () => {
  const updateStockForOrder = async (items: Array<{ id: string; quantity: number }>) => {
    const updates = items.map(async (item) => {
      // Get current stock
      const { data: product, error: fetchError } = await supabase
        .from('products')
        .select('stock_quantity')
        .eq('id', item.id)
        .single();

      if (fetchError || !product) {
        console.error(`Failed to fetch product ${item.id}:`, fetchError);
        return;
      }

      const newQuantity = Math.max(0, product.stock_quantity - item.quantity);
      
      const { error } = await supabase
        .from('products')
        .update({ stock_quantity: newQuantity })
        .eq('id', item.id);
      
      if (error) {
        console.error(`Failed to update stock for product ${item.id}:`, error);
      }
    });

    await Promise.all(updates);
  };

  const restoreStockForOrder = async (items: Array<{ id: string; quantity: number }>) => {
    const updates = items.map(async (item) => {
      const { data, error } = await supabase
        .from('products')
        .select('stock_quantity')
        .eq('id', item.id)
        .single();

      if (!error && data) {
        await supabase
          .from('products')
          .update({ stock_quantity: data.stock_quantity + item.quantity })
          .eq('id', item.id);
      }
    });

    await Promise.all(updates);
  };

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
    updateStockForOrder,
    restoreStockForOrder,
    checkStockAvailability
  };
};
