import { useEffect, useCallback } from 'react';

const ADMIN_ORDERS_KEY = 'dd_admin_orders';
const LOCAL_ORDERS_KEY = 'dd_orders';

/**
 * Hook to help admins sync orders from localStorage
 * This is a workaround while Supabase is unavailable.
 * 
 * To sync: Admin can import an order JSON from customer device,
 * or orders are automatically captured from the checkout flow.
 */
export const useAdminOrderSync = () => {
  
  const getAllLocalOrders = useCallback((): any[] => {
    try {
      const localOrders = JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY) || '[]');
      const adminOrders = JSON.parse(localStorage.getItem(ADMIN_ORDERS_KEY) || '[]');
      
      // Merge and deduplicate by order_number
      const combined = [...localOrders, ...adminOrders];
      const unique = combined.filter((order, index, self) => 
        index === self.findIndex(o => o.order_number === order.order_number)
      );
      
      return unique.sort((a, b) => 
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    } catch {
      return [];
    }
  }, []);

  const importOrderFromJSON = useCallback((jsonString: string): boolean => {
    try {
      const order = JSON.parse(jsonString);
      if (!order.order_number) {
        console.error('Invalid order: missing order_number');
        return false;
      }
      
      const existing = JSON.parse(localStorage.getItem(ADMIN_ORDERS_KEY) || '[]');
      const alreadyExists = existing.some((o: any) => o.order_number === order.order_number);
      
      if (!alreadyExists) {
        existing.unshift(order);
        localStorage.setItem(ADMIN_ORDERS_KEY, JSON.stringify(existing));
      }
      
      return true;
    } catch (e) {
      console.error('Failed to import order:', e);
      return false;
    }
  }, []);

  const updateOrderStatus = useCallback((orderNumber: string, newStatus: string): boolean => {
    try {
      // Update in local orders
      const localOrders = JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY) || '[]');
      const updatedLocal = localOrders.map((o: any) => 
        o.order_number === orderNumber ? { ...o, status: newStatus } : o
      );
      localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(updatedLocal));
      
      // Update in admin orders
      const adminOrders = JSON.parse(localStorage.getItem(ADMIN_ORDERS_KEY) || '[]');
      const updatedAdmin = adminOrders.map((o: any) => 
        o.order_number === orderNumber ? { ...o, status: newStatus } : o
      );
      localStorage.setItem(ADMIN_ORDERS_KEY, JSON.stringify(updatedAdmin));
      
      return true;
    } catch {
      return false;
    }
  }, []);

  const exportAllOrdersJSON = useCallback((): string => {
    const orders = getAllLocalOrders();
    return JSON.stringify(orders, null, 2);
  }, [getAllLocalOrders]);

  return {
    getAllLocalOrders,
    importOrderFromJSON,
    updateOrderStatus,
    exportAllOrdersJSON,
  };
};
