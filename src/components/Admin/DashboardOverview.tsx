import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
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

  // Calculate product metrics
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
      color: 'text-green-600',
    },
    {
      title: 'Total Orders',
      value: stats?.totalOrders?.toString() || '0',
      change: stats?.pendingOrders ? `${stats.pendingOrders} pending` : 'No pending',
      trend: stats?.todayOrders && stats.todayOrders > 0 ? 'up' : 'neutral',
      icon: ShoppingBag,
      color: 'text-blue-600',
    },
    {
      title: 'Customers',
      value: stats?.totalCustomers?.toString() || '0',
      change: 'Registered users',
      trend: 'up',
      icon: Users,
      color: 'text-purple-600',
    },
    {
      title: 'Products',
      value: totalProducts.toString(),
      change: lowStockProducts > 0 ? `${lowStockProducts} low stock` : 'All in stock',
      trend: lowStockProducts > 0 ? 'down' : 'up',
      icon: Package,
      color: 'text-orange-600',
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
                <div className="h-20 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard Overview</h1>
        <p className="text-gray-600 dark:text-gray-400">Welcome back! Here's what's happening with your store.</p>
      </div>

      {/* Alerts */}
      {alerts.some(alert => alert.show) && (
        <div className="space-y-3">
          {alerts.map((alert, index) => 
            alert.show && (
              <div key={index} className={`p-4 rounded-lg border ${
                alert.type === 'error' 
                  ? 'bg-red-50 border-red-200 text-red-800' 
                  : 'bg-yellow-50 border-yellow-200 text-yellow-800'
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
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                  <div className="flex items-center mt-1">
                    {stat.trend === 'up' ? (
                      <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                    ) : stat.trend === 'down' ? (
                      <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
                    ) : (
                      <Clock className="h-4 w-4 text-gray-400 mr-1" />
                    )}
                    <span className={`text-sm ${
                      stat.trend === 'up' ? 'text-green-600' : stat.trend === 'down' ? 'text-red-600' : 'text-gray-500'
                    }`}>
                      {stat.change}
                    </span>
                  </div>
                </div>
                <div className={`p-3 rounded-full bg-gray-100 dark:bg-gray-800 ${stat.color}`}>
                  <stat.icon className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Notifications */}
      <AdminNotifications />

      {/* Additional Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Inventory Status */}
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
                <Progress value={((totalProducts - outOfStockProducts) / totalProducts) * 100} />
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>In Stock: {totalProducts - outOfStockProducts}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="h-4 w-4 text-red-500" />
                  <span>Out of Stock: {outOfStockProducts}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <button className="p-4 text-left border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                <Package className="h-6 w-6 text-blue-600 mb-2" />
                <p className="font-medium">Add Product</p>
                <p className="text-sm text-gray-500">Create new product</p>
              </button>
              <button className="p-4 text-left border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                <ShoppingBag className="h-6 w-6 text-green-600 mb-2" />
                <p className="font-medium">View Orders</p>
                <p className="text-sm text-gray-500">Manage orders</p>
              </button>
              <button className="p-4 text-left border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                <Users className="h-6 w-6 text-purple-600 mb-2" />
                <p className="font-medium">Customers</p>
                <p className="text-sm text-gray-500">Manage customers</p>
              </button>
              <button className="p-4 text-left border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                <TrendingUp className="h-6 w-6 text-orange-600 mb-2" />
                <p className="font-medium">Analytics</p>
                <p className="text-sm text-gray-500">View reports</p>
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DashboardOverview;