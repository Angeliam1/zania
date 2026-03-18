import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  ShoppingBag, 
  DollarSign, 
  Users, 
  Package, 
  TrendingUp, 
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Clock
} from 'lucide-react';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { useDashboardStats } from '@/hooks/useDashboardStats';
import AdminNotifications from '@/components/Admin/AdminNotifications';
import RecentOrdersWidget from '@/components/Admin/RecentOrdersWidget';
import RevenueTrendWidget from '@/components/Admin/RevenueTrendWidget';

const DashboardOverview = () => {
  const { products, loading: productsLoading } = useDatabaseProducts();
  const { data: stats, isLoading: statsLoading } = useDashboardStats();

  const loading = productsLoading || statsLoading;

  const totalProducts = products?.length || 0;
  const lowStockProducts = products?.filter(p => p.stock_quantity <= p.min_stock_level).length || 0;
  const outOfStockProducts = products?.filter(p => p.stock_quantity === 0).length || 0;

  const statCards = [
    {
      title: 'Total Revenue',
      value: stats ? `KSh ${stats.totalRevenue.toLocaleString()}` : 'KSh 0',
      change: stats?.todayRevenue ? `+KSh ${stats.todayRevenue.toLocaleString()} today` : 'No sales today',
      trend: stats?.todayRevenue && stats.todayRevenue > 0 ? 'up' : 'neutral',
      icon: DollarSign,
      color: 'text-success',
    },
    {
      title: 'Total Orders',
      value: stats?.totalOrders?.toString() || '0',
      change: stats?.pendingOrders ? `${stats.pendingOrders} pending` : 'No pending',
      trend: stats?.todayOrders && stats.todayOrders > 0 ? 'up' : 'neutral',
      icon: ShoppingBag,
      color: 'text-info',
    },
    {
      title: 'Customers',
      value: stats?.totalCustomers?.toString() || '0',
      change: 'Registered users',
      trend: 'up',
      icon: Users,
      color: 'text-primary',
    },
    {
      title: 'Products',
      value: totalProducts.toString(),
      change: lowStockProducts > 0 ? `${lowStockProducts} low stock` : 'All in stock',
      trend: lowStockProducts > 0 ? 'down' : 'up',
      icon: Package,
      color: 'text-warning',
    },
  ];

  const alerts = [
    {
      type: 'warning',
      message: `${lowStockProducts} products are running low on stock`,
      action: 'View Inventory',
      show: lowStockProducts > 0,
    },
    {
      type: 'error',
      message: `${outOfStockProducts} products are out of stock`,
      action: 'Restock Now',
      show: outOfStockProducts > 0,
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-20 bg-muted rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard Overview</h1>
        <p className="text-muted-foreground">Welcome back! Here's what's happening with your store.</p>
      </div>

      {/* Alerts */}
      {alerts.some(alert => alert.show) && (
        <div className="space-y-3">
          {alerts.map((alert, index) => 
            alert.show && (
              <div key={index} className={`p-4 rounded-lg border ${
                alert.type === 'error' 
                  ? 'bg-destructive/10 border-destructive/20 text-destructive' 
                  : 'bg-warning/10 border-warning/20 text-warning-foreground'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="h-5 w-5" />
                    <span className="font-medium">{alert.message}</span>
                  </div>
                  <Badge variant="outline" className="cursor-pointer hover:bg-background">
                    {alert.action}
                  </Badge>
                </div>
              </div>
            )
          )}
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  <div className="flex items-center mt-1">
                    {stat.trend === 'up' ? (
                      <TrendingUp className="h-4 w-4 text-success mr-1" />
                    ) : stat.trend === 'down' ? (
                      <TrendingDown className="h-4 w-4 text-destructive mr-1" />
                    ) : (
                      <Clock className="h-4 w-4 text-muted-foreground mr-1" />
                    )}
                    <span className={`text-sm ${
                      stat.trend === 'up' ? 'text-success' : stat.trend === 'down' ? 'text-destructive' : 'text-muted-foreground'
                    }`}>
                      {stat.change}
                    </span>
                  </div>
                </div>
                <div className={`p-3 rounded-full bg-muted ${stat.color}`}>
                  <stat.icon className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Revenue Trend + Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueTrendWidget />
        <RecentOrdersWidget />
      </div>

      {/* Notifications */}
      <AdminNotifications />

      {/* Additional Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Inventory Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Stock Level</span>
                  <span>{totalProducts - outOfStockProducts}/{totalProducts}</span>
                </div>
                <Progress value={totalProducts > 0 ? ((totalProducts - outOfStockProducts) / totalProducts) * 100 : 0} />
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-success" />
                  <span>In Stock: {totalProducts - outOfStockProducts}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="h-4 w-4 text-destructive" />
                  <span>Out of Stock: {outOfStockProducts}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <button className="p-4 text-left border rounded-lg hover:bg-muted transition-colors">
                <Package className="h-6 w-6 text-info mb-2" />
                <p className="font-medium">Add Product</p>
                <p className="text-sm text-muted-foreground">Create new product</p>
              </button>
              <button className="p-4 text-left border rounded-lg hover:bg-muted transition-colors">
                <ShoppingBag className="h-6 w-6 text-success mb-2" />
                <p className="font-medium">View Orders</p>
                <p className="text-sm text-muted-foreground">Manage orders</p>
              </button>
              <button className="p-4 text-left border rounded-lg hover:bg-muted transition-colors">
                <Users className="h-6 w-6 text-primary mb-2" />
                <p className="font-medium">Customers</p>
                <p className="text-sm text-muted-foreground">Manage customers</p>
              </button>
              <button className="p-4 text-left border rounded-lg hover:bg-muted transition-colors">
                <TrendingUp className="h-6 w-6 text-warning mb-2" />
                <p className="font-medium">Analytics</p>
                <p className="text-sm text-muted-foreground">View reports</p>
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DashboardOverview;
