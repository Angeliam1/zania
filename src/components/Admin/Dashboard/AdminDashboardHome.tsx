import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DollarSign, ShoppingCart, Package, Users, AlertTriangle,
  TrendingUp, Clock, CreditCard, ArrowRight, RefreshCw,
  Store
} from 'lucide-react';
import { useDashboardStats } from '@/hooks/useDashboardStats';
import { useEnterpriseStats } from '@/hooks/useEnterpriseStats';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { RevenueChart } from './RevenueChart';
import { OrdersBreakdown } from './OrdersBreakdown';
import { VendorPerformance } from './VendorPerformance';
import { ActivityFeed } from './ActivityFeed';

const AdminDashboardHome = () => {
  const { data: stats, isLoading: statsLoading, refetch } = useDashboardStats();
  const { data: enterpriseStats, isLoading: enterpriseLoading } = useEnterpriseStats();
  const { data: vendorStats } = useQuery({
    queryKey: ['vendor-stats'],
    queryFn: async () => {
      const [{ count: total }, { count: pending }] = await Promise.all([
        supabase.from('vendors').select('*', { count: 'exact', head: true }),
        supabase.from('vendors').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      ]);
      return { total: total || 0, pending: pending || 0 };
    },
  });

  const isLoading = statsLoading || enterpriseLoading;

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-lg md:text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground text-xs md:text-sm">ZANIA Operations Center</p>
        </div>
        <div className="grid grid-cols-2 gap-2 md:gap-4 md:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-3 md:p-6">
                <div className="h-3 bg-muted rounded w-16 mb-2" />
                <div className="h-6 bg-muted rounded w-12" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const kpiCards = [
    {
      label: "Today's Revenue",
      value: `KSh ${(stats?.todayRevenue || 0).toLocaleString()}`,
      icon: DollarSign,
      color: 'text-emerald-600',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/20',
      link: '/admin/analytics',
    },
    {
      label: 'Total Orders',
      value: stats?.totalOrders || 0,
      sub: `${stats?.todayOrders || 0} today`,
      icon: ShoppingCart,
      color: 'text-blue-600',
      bg: 'bg-blue-500/10',
      border: 'border-blue-500/20',
      link: '/admin/orders',
    },
    {
      label: 'Pending',
      value: stats?.pendingOrders || 0,
      icon: Clock,
      color: 'text-amber-600',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/20',
      alert: (stats?.pendingOrders || 0) > 5,
      link: '/admin/orders',
    },
    {
      label: 'Customers',
      value: stats?.totalCustomers || 0,
      icon: Users,
      color: 'text-violet-600',
      bg: 'bg-violet-500/10',
      border: 'border-violet-500/20',
      link: '/admin/customers',
    },
    {
      label: 'Revenue',
      value: `KSh ${((stats?.totalRevenue || 0) / 1000).toFixed(0)}K`,
      icon: TrendingUp,
      color: 'text-emerald-600',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/20',
      link: '/admin/analytics',
    },
    {
      label: 'Products',
      value: stats?.totalProducts || 0,
      icon: Package,
      color: 'text-cyan-600',
      bg: 'bg-cyan-500/10',
      border: 'border-cyan-500/20',
      link: '/admin/products',
    },
    {
      label: 'Low Stock',
      value: stats?.lowStockProducts || 0,
      icon: AlertTriangle,
      color: 'text-orange-600',
      bg: 'bg-orange-500/10',
      border: 'border-orange-500/20',
      alert: (stats?.lowStockProducts || 0) > 0,
      link: '/admin/inventory',
    },
    {
      label: 'Vendors',
      value: vendorStats?.total || 0,
      sub: vendorStats?.pending ? `${vendorStats.pending} pending` : undefined,
      icon: Store,
      color: 'text-indigo-600',
      bg: 'bg-indigo-500/10',
      border: 'border-indigo-500/20',
      alert: (vendorStats?.pending || 0) > 0,
      link: '/admin/vendors',
    },
  ];

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h1 className="text-lg md:text-2xl font-bold truncate">Dashboard</h1>
          <p className="text-muted-foreground text-[10px] md:text-sm">ZANIA Operations Center</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()} className="shrink-0 h-8 text-xs">
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
          <span className="hidden sm:inline">Refresh</span>
        </Button>
      </div>

      {/* KPI Grid - 2 cols mobile, 4 cols desktop */}
      <div className="grid grid-cols-2 gap-2 md:gap-4 lg:grid-cols-4">
        {kpiCards.map((card) => (
          <Link key={card.label} to={card.link || '#'}>
            <Card className={`hover:shadow-md transition-all cursor-pointer ${card.border} ${card.alert ? 'ring-1 ring-destructive/30' : ''}`}>
              <CardContent className="p-3 md:p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className={`p-1.5 md:p-2 rounded-lg ${card.bg}`}>
                    <card.icon className={`w-3.5 h-3.5 md:w-4 md:h-4 ${card.color}`} />
                  </div>
                  {card.alert && <Badge variant="destructive" className="text-[8px] h-4 px-1">!</Badge>}
                </div>
                <p className="text-lg md:text-2xl font-bold leading-tight">{card.value}</p>
                <p className="text-[10px] md:text-xs text-muted-foreground mt-0.5 truncate">{card.label}</p>
                {card.sub && <p className="text-[9px] text-muted-foreground">{card.sub}</p>}
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        <RevenueChart />
        <OrdersBreakdown />
      </div>

      {/* Vendor Performance + Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        <VendorPerformance />
        <ActivityFeed />
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-sm md:text-lg">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-2 md:gap-3 md:grid-cols-4 px-4 pb-4">
          {[
            { label: 'Add Product', icon: Package, link: '/admin/products' },
            { label: 'Process Orders', icon: ShoppingCart, link: '/admin/orders' },
            { label: 'Manage Vendors', icon: Store, link: '/admin/vendors' },
            { label: 'View Reports', icon: TrendingUp, link: '/admin/analytics' },
          ].map(action => (
            <Link key={action.label} to={action.link}>
              <Button variant="outline" className="w-full justify-between h-auto py-2.5 md:py-3 text-xs md:text-sm">
                <span className="flex items-center gap-1.5">
                  <action.icon className="w-3.5 h-3.5" />
                  <span className="truncate">{action.label}</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </Button>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboardHome;
