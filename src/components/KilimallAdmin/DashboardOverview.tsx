import React from 'react';
import { Link } from 'react-router-dom';
import { useAdminBanners } from '@/hooks/useBanners';
import { useAdminFlashSales } from '@/hooks/useFlashSales';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { useAdminIconGrid } from '@/hooks/useIconGrid';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Image, Zap, Package, Grid3X3, TrendingUp, AlertTriangle, ArrowRight } from 'lucide-react';

const DashboardOverview = () => {
  const { banners } = useAdminBanners();
  const { flashSales } = useAdminFlashSales();
  const { products, loading } = useDatabaseProducts();
  const { items: icons } = useAdminIconGrid();

  const activeBanners = banners.filter(b => b.is_active).length;
  const activeFlashSales = flashSales.filter(f => f.is_active).length;
  const flashSaleProducts = products.filter(p => (p as any).is_flash_sale).length;
  const lowStockProducts = products.filter(p => p.stock_quantity < 10);
  const outOfStockProducts = products.filter(p => p.stock_quantity === 0);
  const activeIcons = icons.filter(i => i.is_active).length;

  const stats = [
    { label: 'Active Banners', value: activeBanners, total: banners.length, icon: Image, color: 'text-blue-500', bg: 'bg-blue-500/10', link: '/admin/banners' },
    { label: 'Flash Sales', value: activeFlashSales, total: flashSales.length, icon: Zap, color: 'text-yellow-500', bg: 'bg-yellow-500/10', link: '/admin/flash-sales' },
    { label: 'Total Products', value: products.length, icon: Package, color: 'text-green-500', bg: 'bg-green-500/10', link: '/admin/products' },
    { label: 'Icon Grid', value: activeIcons, total: icons.length, icon: Grid3X3, color: 'text-purple-500', bg: 'bg-purple-500/10', link: '/admin/icon-grid' },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Welcome to Digital Den Admin</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Link key={stat.label} to={stat.link}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <div className={`p-2 rounded-lg ${stat.bg}`}>
                    <stat.icon className={`w-4 h-4 ${stat.color}`} />
                  </div>
                  {stat.label}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{stat.value}</p>
                {stat.total !== undefined && (
                  <p className="text-sm text-muted-foreground">of {stat.total} total</p>
                )}
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Alerts Section */}
      {(lowStockProducts.length > 0 || outOfStockProducts.length > 0) && (
        <Card className="border-orange-200 bg-orange-50 dark:border-orange-900 dark:bg-orange-950/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-600">
              <AlertTriangle className="w-5 h-5" />
              Inventory Alerts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {outOfStockProducts.length > 0 && (
              <div>
                <p className="font-medium text-destructive">Out of Stock ({outOfStockProducts.length})</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {outOfStockProducts.slice(0, 5).map(p => (
                    <span key={p.id} className="text-sm px-2 py-1 bg-destructive/10 rounded">{p.name}</span>
                  ))}
                  {outOfStockProducts.length > 5 && (
                    <span className="text-sm text-muted-foreground">+{outOfStockProducts.length - 5} more</span>
                  )}
                </div>
              </div>
            )}
            {lowStockProducts.length > 0 && (
              <div>
                <p className="font-medium text-orange-600">Low Stock ({lowStockProducts.length})</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {lowStockProducts.slice(0, 5).map(p => (
                    <span key={p.id} className="text-sm px-2 py-1 bg-orange-100 dark:bg-orange-900/20 rounded">
                      {p.name} ({p.stock_quantity})
                    </span>
                  ))}
                  {lowStockProducts.length > 5 && (
                    <span className="text-sm text-muted-foreground">+{lowStockProducts.length - 5} more</span>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Link to="/admin/products">
            <Button variant="outline" className="w-full justify-between">
              Add Product <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link to="/admin/banners">
            <Button variant="outline" className="w-full justify-between">
              Add Banner <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link to="/admin/flash-sales">
            <Button variant="outline" className="w-full justify-between">
              Manage Flash Sale <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link to="/admin/icon-grid">
            <Button variant="outline" className="w-full justify-between">
              Edit Icons <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </CardContent>
      </Card>

      {/* Flash Sale Products */}
      {flashSaleProducts > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-500" />
              Flash Sale Products ({flashSaleProducts})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
              {products.filter(p => (p as any).is_flash_sale).slice(0, 6).map(product => (
                <div key={product.id} className="text-center">
                  <img
                    src={product.image_url || '/placeholder.svg'}
                    alt={product.name}
                    className="w-full aspect-square object-cover rounded-lg"
                  />
                  <p className="text-xs mt-1 truncate">{product.name}</p>
                  <p className="text-xs font-bold text-primary">KSh {product.price.toLocaleString()}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default DashboardOverview;
