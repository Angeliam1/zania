import { useQuery } from 'react-query';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'YOUR_SUPABASE_URL';
const supabaseKey = 'YOUR_SUPABASE_KEY';
const supabase = createClient(supabaseUrl, supabaseKey);

export const useDashboardStats = () => {
  return useQuery('dashboardStats', async () => {
    const [{ data: profiles }, { data: orders }, { data: products }] = await Promise.all([
      supabase.from('profiles').select('id').eq('role', 'customer'),
      supabase.from('orders').select('id, revenue, created_at'),
      supabase.from('products').select('id, stock')
    ]);

    const totalCustomers = profiles.length;
    const totalRevenue = orders.reduce((total, order) => total + order.revenue, 0);
    const todayRevenue = orders
      .filter(order => new Date(order.created_at).toISOString().slice(0, 10) === new Date().toISOString().slice(0, 10))
      .reduce((total, order) => total + order.revenue, 0);
    const totalOrders = orders.length;
    const todayOrders = orders.filter(order => new Date(order.created_at).toISOString().slice(0, 10) === new Date().toISOString().slice(0, 10)).length;
    const pendingOrders = orders.filter(order => order.status === 'pending').length;
    const totalProducts = products.length;
    const lowStockProducts = products.filter(product => product.stock < 5).length;

    return {
      totalCustomers,
      todayRevenue,
      totalRevenue,
      totalOrders,
      todayOrders,
      pendingOrders,
      totalProducts,
      lowStockProducts,
    };
  });
};