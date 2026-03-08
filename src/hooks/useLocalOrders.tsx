import { useState, useEffect, useCallback } from 'react';

export interface LocalOrder {
  id: string;
  order_number: string;
  status: string;
  items: any[];
  subtotal: number;
  delivery_fee: number;
  total_amount: number;
  payment_method: string;
  shipping_info: any;
  created_at: string;
}

const STORAGE_KEY = 'dd_orders';

const getStoredOrders = (): LocalOrder[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw).map((o: any, i: number) => ({
      ...o,
      id: o.id || o.order_number || `local-${i}`,
    }));
  } catch {
    return [];
  }
};

export const useLocalOrders = () => {
  const [orders, setOrders] = useState<LocalOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = useCallback(() => {
    setLoading(true);
    setOrders(getStoredOrders());
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const getOrderByNumber = useCallback((orderNumber: string): LocalOrder | null => {
    const all = getStoredOrders();
    return all.find(o => o.order_number === orderNumber) || null;
  }, []);

  return { orders, loading, fetchOrders, getOrderByNumber };
};
