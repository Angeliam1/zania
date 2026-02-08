import { supabase } from '@/integrations/supabase/client';
import { CartItem } from '@/types';

export interface StockValidationResult {
  isValid: boolean;
  outOfStockItems: { item: CartItem; currentStock: number }[];
  insufficientStockItems: { item: CartItem; currentStock: number; requested: number }[];
}

export const useCartStockValidation = () => {
  /**
   * Validate cart items against current database stock levels
   * This should be called right before placing an order
   */
  const validateCartStock = async (items: CartItem[]): Promise<StockValidationResult> => {
    const productIds = items.map(item => item.product.id);
    
    // Fetch current stock levels from database
    const { data: products, error } = await supabase
      .from('products')
      .select('id, name, stock_quantity')
      .in('id', productIds);

    if (error) {
      console.error('Error validating stock:', error);
      throw new Error('Failed to validate stock availability');
    }

    const stockMap = new Map(products?.map(p => [p.id, p.stock_quantity]) ?? []);
    
    const outOfStockItems: { item: CartItem; currentStock: number }[] = [];
    const insufficientStockItems: { item: CartItem; currentStock: number; requested: number }[] = [];

    for (const item of items) {
      const currentStock = stockMap.get(item.product.id) ?? 0;
      
      if (currentStock === 0) {
        outOfStockItems.push({ item, currentStock: 0 });
      } else if (currentStock < item.quantity) {
        insufficientStockItems.push({ 
          item, 
          currentStock, 
          requested: item.quantity 
        });
      }
    }

    return {
      isValid: outOfStockItems.length === 0 && insufficientStockItems.length === 0,
      outOfStockItems,
      insufficientStockItems,
    };
  };

  return { validateCartStock };
};
