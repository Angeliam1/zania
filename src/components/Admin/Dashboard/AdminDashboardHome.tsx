import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DollarSign, ShoppingCart, Package, Users, AlertTriangle,
  TrendingUp, Clock, CreditCard, ArrowRight, RefreshCw,
  Store, Zap, Eye
} from 'lucide-react';
import { useDashboardStats } from '@/hooks/useDashboardStats';
import { useEnterpriseStats } from '@/hooks/useEnterpriseStats';
import { RevenueChart } from './RevenueChart';
import { OrdersBreakdown } from './OrdersBreakdown';
import { VendorPerformance } from './VendorPerformance';
import { ActivityFeed } from './ActivityFeed';

const AdminDashboardHome = () => {
  const { data: stats, isLoading: statsLoading, refetch } = useDashboardStats();
  const { data: enterpriseStats, isLoading: enterpriseLoading } = useEnterpriseStats();

  const isLoading = statsLoading || enterpriseLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground text-sm">ZANIA Operations Center</p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-muted rounded w-24 mb-2" />
                <div className="h-8 bg-muted rounded w-16" />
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
      label: 'Pending Orders',
      value: stats?.pendingOrders || 0,
      icon: Clock,
      color: 'text-amber-600',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/20',
      alert: (stats?.pendingOrders || 0) > 5,
      link: '/admin/orders',
    },
    {
      label: 'Total Customers',
      value: stats?.totalCustomers || 0,
      icon: Users,
      color: 'text-violet-600',
      bg: 'bg-violet-500/10',
      border: 'border-violet-500/20',
      link: '/admin/customers',
    },
    {
      label: 'Total Revenue',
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
      label: 'Failed Payments',
      value: enterpriseStats?.failedPayments || 0,
      icon: CreditCard,
      color: 'text-red-600',
      bg: 'bg-red-500/10',
      border: 'border-red-500/20',
      alert: (enterpriseStats?.failedPayments || 0) > 0,
      link: '/admin/payments',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground text-sm">ZANIA Operations Center</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card) => (
          <Link key={card.label} to={card.link || '#'}>
            <Card className={`hover:shadow-md transition-all cursor-pointer ${card.border} ${card.alert ? 'ring-1 ring-destructive/30' : ''}`}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className={`p-2 rounded-lg ${card.bg}`}>
                    <card.icon className={`w-4 h-4 ${card.color}`} />
                  </div>
                  {card.alert && <Badge variant="destructive" className="text-[10px]">!</Badge>}
                </div>
                <p className="text-2xl font-bold">{card.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{card.label}</p>
                {card.sub && <p className="text-[10px] text-muted-foreground">{card.sub}</p>}
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueChart />
        <OrdersBreakdown />
      </div>

      {/* Vendor Performance + Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <VendorPerformance />
        <ActivityFeed />
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Add Product', icon: Package, link: '/admin/products' },
            { label: 'Process Orders', icon: ShoppingCart, link: '/admin/orders' },
            { label: 'Manage Vendors', icon: Store, link: '/admin/vendors' },
            { label: 'View Reports', icon: TrendingUp, link: '/admin/analytics' },
          ].map(action => (
            <Link key={action.label} to={action.link}>
              <Button variant="outline" className="w-full justify-between h-auto py-3">
                <span className="flex items-center gap-2">
                  <action.icon className="w-4 h-4" />
                  {action.label}
                </span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboardHome;
