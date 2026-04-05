import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const useDashboardStats = () => {
  return useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const [
        { count: totalCustomers },
        { data: orders },
        { count: totalProducts },
        { data: lowStockData },
      ] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('orders').select('id, total_amount, created_at, status'),
        supabase.from('products').select('*', { count: 'exact', head: true }),
        supabase.from('products').select('id').lt('stock_quantity', 5),
      ]);

      const allOrders = orders || [];
      const today = new Date().toISOString().slice(0, 10);

      const todayOrders = allOrders.filter(
        (o) => o.created_at?.slice(0, 10) === today
      );
      const totalRevenue = allOrders.reduce(
        (sum, o) => sum + (o.total_amount || 0),
        0
      );
      const todayRevenue = todayOrders.reduce(
        (sum, o) => sum + (o.total_amount || 0),
        0
      );
      const pendingOrders = allOrders.filter(
        (o) => o.status === 'pending'
      ).length;

      return {
        totalCustomers: totalCustomers || 0,
        totalRevenue,
        todayRevenue,
        totalOrders: allOrders.length,
        todayOrders: todayOrders.length,
        pendingOrders,
        totalProducts: totalProducts || 0,
        lowStockProducts: lowStockData?.length || 0,
      };
    },
  });
};
