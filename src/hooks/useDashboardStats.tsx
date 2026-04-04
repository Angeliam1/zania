import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface DashboardStats {
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  totalCustomers: number;
  lowStockProducts: number;
  pendingOrders: number;
  todayOrders: number;
  todayRevenue: number;
  recentOrders: any[];
  topProducts: any[];
}

export const useDashboardStats = () => {
  return useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async (): Promise<DashboardStats> => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Parallel fetch all stats
      const [
        productsRes,
        ordersRes,
        customersRes,
        lowStockRes,
        todayOrdersRes,
        recentOrdersRes,
      ] = await Promise.all([
        supabase.from('products').select('id, stock_quantity, min_stock_level', { count: 'exact' }),
        supabase.from('orders').select('id, total_amount, status, created_at', { count: 'exact' }),
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('products').select('id').lt('stock_quantity', 10),
        supabase.from('orders').select('id, total_amount').gte('created_at', today.toISOString()),
        supabase.from('orders').select('*, user_id').order('created_at', { ascending: false }).limit(5),
      ]);

      const statsError =
        productsRes.error ||
        ordersRes.error ||
        customersRes.error ||
        lowStockRes.error ||
        todayOrdersRes.error ||
        recentOrdersRes.error;

      if (statsError) {
        console.error('SUPABASE ERROR:', statsError);
        throw statsError;
      }

      const totalProducts = productsRes.count || 0;
      const totalOrders = ordersRes.count || 0;
      const totalCustomers = customersRes.count || 0;
      const lowStockProducts = lowStockRes.data?.length || 0;
      
      const totalRevenue = ordersRes.data?.reduce((sum, o) => sum + Number(o.total_amount || 0), 0) || 0;
      const pendingOrders = ordersRes.data?.filter(o => o.status === 'pending').length || 0;
      
      const todayOrders = todayOrdersRes.data?.length || 0;
      const todayRevenue = todayOrdersRes.data?.reduce((sum, o) => sum + Number(o.total_amount || 0), 0) || 0;

      // Get top products by fetching order items
      const { data: topProductsData, error: topProductsError } = await supabase
        .from('products')
        .select('id, name, price, stock_quantity, image_url')
        .order('stock_quantity', { ascending: true })
        .limit(5);

      if (topProductsError) {
        console.error('SUPABASE ERROR:', topProductsError);
        throw topProductsError;
      }

      return {
        totalProducts,
        totalOrders,
        totalRevenue,
        totalCustomers,
        lowStockProducts,
        pendingOrders,
        todayOrders,
        todayRevenue,
        recentOrders: recentOrdersRes.data || [],
        topProducts: topProductsData || [],
      };
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });
};
