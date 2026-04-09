import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Download } from 'lucide-react';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardHeader } from '@/components/ui/card';
import KPICards from './Analytics/KPICards';
import RevenueChart from './Analytics/RevenueChart';
import CategoryPieChart from './Analytics/CategoryPieChart';
import TopProductsChart from './Analytics/TopProductsChart';
import LowStockTable from './Analytics/LowStockTable';
import SalesDetailTabs from './Analytics/SalesDetailTabs';
import CustomerInsights from './Analytics/CustomerInsights';

interface SalesMetrics {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  topProducts: Array<{ product_name: string; quantity_sold: number; revenue: number }>;
  dailySales: Array<{ date: string; revenue: number; orders: number }>;
  salesByCategory: Array<{ name: string; value: number }>;
  lowStockProducts: Array<{ id: string; name: string; stock_quantity: number; min_stock_level: number }>;
  revenueGrowth: number;
  ordersGrowth: number;
  totalCustomers: number;
  newCustomers: number;
  returningCustomers: number;
  ordersByStatus: Array<{ status: string; count: number }>;
}

const SalesAnalytics = () => {
  const [metrics, setMetrics] = useState<SalesMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    from: startOfDay(subDays(new Date(), 30)),
    to: endOfDay(new Date())
  });

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      
      const [ordersRes, lowStockRes, categoriesRes, profilesRes] = await Promise.all([
        supabase.from('orders').select('*')
          .gte('created_at', dateRange.from.toISOString())
          .lte('created_at', dateRange.to.toISOString()),
        supabase.from('products').select('id, name, stock_quantity, min_stock_level')
          .lt('stock_quantity', 5).eq('is_active', true)
          .order('stock_quantity', { ascending: true }).limit(10),
        supabase.from('categories').select('id, name'),
        supabase.from('profiles').select('id, created_at', { count: 'exact' }),
      ]);

      if (ordersRes.error) throw ordersRes.error;
      const orders = ordersRes.data;
      const categories = categoriesRes.data;

      const totalRevenue = orders?.reduce((sum, o) => sum + Number(o.total_amount), 0) || 0;
      const totalOrders = orders?.length || 0;
      const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

      const productSales: Record<string, { quantity: number; revenue: number }> = {};
      const categorySales: Record<string, number> = {};

      // Fetch order items for analytics
      const orderIds = orders?.map(o => o.id) || [];
      let allOrderItems: any[] = [];
      if (orderIds.length > 0) {
        const { data: oi } = await supabase
          .from('order_items')
          .select('order_id, product_name, price, quantity, product_id')
          .in('order_id', orderIds);
        allOrderItems = oi || [];
      }

      allOrderItems.forEach((item: any) => {
        const name = item.product_name || 'Unknown';
        const rev = (item.price || 0) * (item.quantity || 1);
        if (!productSales[name]) productSales[name] = { quantity: 0, revenue: 0 };
        productSales[name].quantity += item.quantity || 1;
        productSales[name].revenue += rev;
      });

      const topProducts = Object.entries(productSales)
        .map(([n, d]) => ({ product_name: n, quantity_sold: d.quantity, revenue: d.revenue }))
        .sort((a, b) => b.revenue - a.revenue).slice(0, 5);

      const salesByCategory = Object.entries(categorySales)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value).slice(0, 8);

      const dailySalesMap: Record<string, { revenue: number; orders: number }> = {};
      orders?.forEach(order => {
        const date = format(new Date(order.created_at), 'MMM dd');
        if (!dailySalesMap[date]) dailySalesMap[date] = { revenue: 0, orders: 0 };
        dailySalesMap[date].revenue += Number(order.total_amount);
        dailySalesMap[date].orders += 1;
      });
      const dailySales = Object.entries(dailySalesMap)
        .map(([date, data]) => ({ date, ...data }));

      // Growth rates
      const periodLength = dateRange.to.getTime() - dateRange.from.getTime();
      const prevStart = new Date(dateRange.from.getTime() - periodLength);
      const { data: prevOrders } = await supabase.from('orders').select('*')
        .gte('created_at', prevStart.toISOString())
        .lt('created_at', dateRange.from.toISOString());

      const prevRevenue = prevOrders?.reduce((s, o) => s + Number(o.total_amount), 0) || 0;
      const prevCount = prevOrders?.length || 0;

      // Customer insights
      const totalCustomers = profilesRes.count || 0;
      const thirtyDaysAgo = subDays(new Date(), 30).toISOString();
      const newCustomers = profilesRes.data?.filter(p => p.created_at >= thirtyDaysAgo).length || 0;
      
      // Returning = users with >1 order
      const userOrderCounts: Record<string, number> = {};
      orders?.forEach(o => { userOrderCounts[o.user_id] = (userOrderCounts[o.user_id] || 0) + 1; });
      const returningCustomers = Object.values(userOrderCounts).filter(c => c > 1).length;

      // Order status breakdown
      const statusCounts: Record<string, number> = {};
      orders?.forEach(o => { statusCounts[o.status] = (statusCounts[o.status] || 0) + 1; });
      const ordersByStatus = Object.entries(statusCounts).map(([status, count]) => ({ status, count }));

      setMetrics({
        totalRevenue, totalOrders, averageOrderValue, topProducts, dailySales, salesByCategory,
        lowStockProducts: lowStockRes.data || [],
        revenueGrowth: prevRevenue > 0 ? ((totalRevenue - prevRevenue) / prevRevenue) * 100 : 0,
        ordersGrowth: prevCount > 0 ? ((totalOrders - prevCount) / prevCount) * 100 : 0,
        totalCustomers,
        newCustomers,
        returningCustomers,
        ordersByStatus,
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAnalytics(); }, [dateRange]);

  const exportData = () => {
    if (!metrics) return;
    const csv = ['Date,Revenue,Orders', ...metrics.dailySales.map(d => `${d.date},${d.revenue},${d.orders}`)].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales-report-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2"><Skeleton className="h-4 w-24" /></CardHeader>
              <div className="p-6 pt-0"><Skeleton className="h-8 w-32" /></div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Sales Analytics</h2>
          <p className="text-muted-foreground text-sm">Track your business performance</p>
        </div>
        <div className="flex gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm">
                <CalendarIcon className="h-4 w-4 mr-2" />
                {format(dateRange.from, 'MMM dd')} - {format(dateRange.to, 'MMM dd')}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                mode="range"
                defaultMonth={dateRange.from}
                selected={{ from: dateRange.from, to: dateRange.to }}
                onSelect={(range) => {
                  if (range?.from && range?.to) {
                    setDateRange({ from: startOfDay(range.from), to: endOfDay(range.to) });
                  }
                }}
                numberOfMonths={2}
              />
            </PopoverContent>
          </Popover>
          <Button onClick={exportData} variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />Export
          </Button>
        </div>
      </div>

      {metrics && (
        <>
          <KPICards
            totalRevenue={metrics.totalRevenue}
            totalOrders={metrics.totalOrders}
            averageOrderValue={metrics.averageOrderValue}
            revenueGrowth={metrics.revenueGrowth}
            ordersGrowth={metrics.ordersGrowth}
            lowStockCount={metrics.lowStockProducts.length}
          />

          <RevenueChart data={metrics.dailySales} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <CategoryPieChart data={metrics.salesByCategory} />
            <TopProductsChart data={metrics.topProducts} />
          </div>

          <CustomerInsights
            totalCustomers={metrics.totalCustomers}
            newCustomers={metrics.newCustomers}
            returningCustomers={metrics.returningCustomers}
            ordersByStatus={metrics.ordersByStatus}
          />

          <LowStockTable products={metrics.lowStockProducts} />

          <SalesDetailTabs topProducts={metrics.topProducts} dailySales={metrics.dailySales} />
        </>
      )}
    </div>
  );
};

export default SalesAnalytics;
