import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  DollarSign, ShoppingCart, Package, Users, AlertTriangle, 
  TrendingUp, Clock, CreditCard, ArrowRight, RefreshCw,
  Zap, FileWarning
} from 'lucide-react';
import { useDashboardStats } from '@/hooks/useDashboardStats';
import { useEnterpriseStats } from '@/hooks/useEnterpriseStats';

const EnterpriseDashboard = () => {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: enterpriseStats, isLoading: enterpriseLoading, refetch } = useEnterpriseStats();

  const isLoading = statsLoading || enterpriseLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground">Operations Control Center</p>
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

  const mainStats = [
    { 
      label: "Today's Revenue", 
      value: `KSh ${(stats?.todayRevenue || 0).toLocaleString()}`,
      icon: DollarSign,
      color: 'text-green-500',
      bg: 'bg-green-500/10',
      trend: '+12%'
    },
    { 
      label: "Today's Orders", 
      value: stats?.todayOrders || 0,
      icon: ShoppingCart,
      color: 'text-blue-500',
      bg: 'bg-blue-500/10',
      link: '/admin/orders'
    },
    { 
      label: 'Pending Orders', 
      value: stats?.pendingOrders || 0,
      icon: Clock,
      color: 'text-yellow-500',
      bg: 'bg-yellow-500/10',
      alert: (stats?.pendingOrders || 0) > 5,
      link: '/admin/orders?status=pending'
    },
    { 
      label: 'Total Customers', 
      value: stats?.totalCustomers || 0,
      icon: Users,
      color: 'text-purple-500',
      bg: 'bg-purple-500/10',
      link: '/admin/customers'
    },
  ];

  const secondaryStats = [
    { 
      label: 'Total Products', 
      value: stats?.totalProducts || 0,
      icon: Package,
      color: 'text-cyan-500',
      bg: 'bg-cyan-500/10',
      link: '/admin/products'
    },
    { 
      label: 'Low Stock Items', 
      value: stats?.lowStockProducts || 0,
      icon: AlertTriangle,
      color: 'text-orange-500',
      bg: 'bg-orange-500/10',
      alert: (stats?.lowStockProducts || 0) > 0,
      link: '/admin/inventory'
    },
    { 
      label: 'Active Flash Sales', 
      value: enterpriseStats?.activeFlashSales || 0,
      icon: Zap,
      color: 'text-pink-500',
      bg: 'bg-pink-500/10',
      link: '/admin/marketing/flash-sales'
    },
    { 
      label: 'Failed Payments', 
      value: enterpriseStats?.failedPayments || 0,
      icon: CreditCard,
      color: 'text-red-500',
      bg: 'bg-red-500/10',
      alert: (enterpriseStats?.failedPayments || 0) > 0,
      link: '/admin/payments/failed'
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Operations Control Center</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {mainStats.map((stat) => (
          <Link key={stat.label} to={stat.link || '#'}>
            <Card className={`hover:shadow-md transition-shadow cursor-pointer ${stat.alert ? 'border-destructive' : ''}`}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <div className={`p-2 rounded-lg ${stat.bg}`}>
                    <stat.icon className={`w-4 h-4 ${stat.color}`} />
                  </div>
                  {stat.label}
                  {stat.alert && <Badge variant="destructive" className="ml-auto text-xs">Action</Badge>}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <p className="text-3xl font-bold">{stat.value}</p>
                  {stat.trend && (
                    <span className="text-sm text-green-500 flex items-center">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      {stat.trend}
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {secondaryStats.map((stat) => (
          <Link key={stat.label} to={stat.link || '#'}>
            <Card className={`hover:shadow-md transition-shadow cursor-pointer ${stat.alert ? 'border-orange-400' : ''}`}>
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-2">
                  <div className={`p-1.5 rounded-lg ${stat.bg}`}>
                    <stat.icon className={`w-3 h-3 ${stat.color}`} />
                  </div>
                  {stat.label}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-2xl font-bold">{stat.value}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Alerts Section */}
      {((stats?.lowStockProducts || 0) > 0 || (enterpriseStats?.failedPayments || 0) > 0) && (
        <Card className="border-orange-200 bg-orange-50 dark:border-orange-900 dark:bg-orange-950/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-600">
              <AlertTriangle className="w-5 h-5" />
              Action Required
            </CardTitle>
          </CardHeader>
          <CardContent className="grid md:grid-cols-2 gap-4">
            {(stats?.lowStockProducts || 0) > 0 && (
              <Link to="/admin/inventory">
                <div className="p-4 bg-background rounded-lg border hover:border-orange-400 transition-colors">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Low Stock Alert</p>
                      <p className="text-sm text-muted-foreground">
                        {stats?.lowStockProducts} products need restocking
                      </p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-muted-foreground" />
                  </div>
                </div>
              </Link>
            )}
            {(enterpriseStats?.failedPayments || 0) > 0 && (
              <Link to="/admin/payments/failed">
                <div className="p-4 bg-background rounded-lg border hover:border-red-400 transition-colors">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-destructive">Failed Payments</p>
                      <p className="text-sm text-muted-foreground">
                        {enterpriseStats?.failedPayments} payments need attention
                      </p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-muted-foreground" />
                  </div>
                </div>
              </Link>
            )}
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            <Link to="/admin/products">
              <Button variant="outline" className="w-full justify-between">
                Add Product <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/admin/orders?status=pending">
              <Button variant="outline" className="w-full justify-between">
                Process Orders <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/admin/marketing/coupons">
              <Button variant="outline" className="w-full justify-between">
                Create Coupon <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/admin/reports">
              <Button variant="outline" className="w-full justify-between">
                View Reports <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Recent Orders */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Recent Orders</CardTitle>
            <Link to="/admin/orders">
              <Button variant="ghost" size="sm">View All</Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats?.topProducts?.slice(0, 3).map((product: any) => (
                <div key={product.id} className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
                  <img 
                    src={product.image_url || '/placeholder.svg'} 
                    alt={product.name}
                    className="w-10 h-10 rounded object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate text-sm">{product.name}</p>
                    <p className="text-xs text-muted-foreground">Stock: {product.stock_quantity}</p>
                  </div>
                  <p className="text-sm font-medium">KSh {product.price?.toLocaleString()}</p>
                </div>
              ))}
              {(!stats?.topProducts || stats.topProducts.length === 0) && (
                <p className="text-sm text-muted-foreground text-center py-4">No recent products</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EnterpriseDashboard;
