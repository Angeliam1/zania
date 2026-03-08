import React from 'react';
import { Link } from 'react-router-dom';
import { useAdminBanners } from '@/hooks/useBanners';
import { useAdminFlashSales } from '@/hooks/useFlashSales';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { useAdminIconGrid } from '@/hooks/useIconGrid';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Image, Zap, Package, Grid3X3, TrendingUp, AlertTriangle, ArrowRight, DollarSign, ShoppingBag, Users, BarChart3 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const DashboardOverview = () => {
  const { banners } = useAdminBanners();
  const { flashSales } = useAdminFlashSales();
  const { products, loading } = useDatabaseProducts();
  const { items: icons } = useAdminIconGrid();

  const activeBanners = banners.filter(b => b.is_active).length;
  const activeFlashSales = flashSales.filter(f => f.is_active).length;
  const flashSaleProducts = products.filter(p => (p as any).is_flash_sale).length;
  const lowStockProducts = products.filter(p => p.stock_quantity < 10 && p.stock_quantity > 0);
  const outOfStockProducts = products.filter(p => p.stock_quantity === 0);
  const activeProducts = products.filter(p => (p as any).is_active !== false);
  const totalInventoryValue = products.reduce((sum, p) => sum + (p.price * p.stock_quantity), 0);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black">Dashboard</h1>
        <p className="text-muted-foreground text-sm">Digital Den Operations Center</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                <Package className="w-5 h-5 text-primary" />
              </div>
              <Badge variant="secondary" className="text-xs">{activeProducts.length} active</Badge>
            </div>
            <p className="text-2xl font-black">{products.length}</p>
            <p className="text-xs text-muted-foreground mt-1">Total Products</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-500/5 to-amber-500/10 border-amber-500/20">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-amber-600" />
              </div>
            </div>
            <p className="text-2xl font-black">KSh {(totalInventoryValue / 1000000).toFixed(1)}M</p>
            <p className="text-xs text-muted-foreground mt-1">Inventory Value</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/5 to-blue-500/10 border-blue-500/20">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center">
                <Image className="w-5 h-5 text-blue-600" />
              </div>
              <Badge variant="secondary" className="text-xs">{activeBanners} live</Badge>
            </div>
            <p className="text-2xl font-black">{banners.length}</p>
            <p className="text-xs text-muted-foreground mt-1">Total Banners</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500/5 to-purple-500/10 border-purple-500/20">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 bg-purple-500/10 rounded-xl flex items-center justify-center">
                <Zap className="w-5 h-5 text-purple-600" />
              </div>
              <Badge variant="secondary" className="text-xs">{activeFlashSales} active</Badge>
            </div>
            <p className="text-2xl font-black">{flashSales.length}</p>
            <p className="text-xs text-muted-foreground mt-1">Flash Sales</p>
          </CardContent>
        </Card>
      </div>

      {/* Alerts */}
      {(lowStockProducts.length > 0 || outOfStockProducts.length > 0) && (
        <Card className="border-destructive/20 bg-destructive/5">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-bold text-destructive">
              <AlertTriangle className="w-4 h-4" />
              Inventory Alerts ({outOfStockProducts.length + lowStockProducts.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {outOfStockProducts.length > 0 && (
              <div>
                <p className="text-xs font-bold text-destructive mb-2">Out of Stock ({outOfStockProducts.length})</p>
                <div className="flex flex-wrap gap-1.5">
                  {outOfStockProducts.slice(0, 8).map(p => (
                    <Badge key={p.id} variant="destructive" className="text-xs font-medium">
                      {p.name}
                    </Badge>
                  ))}
                  {outOfStockProducts.length > 8 && (
                    <Badge variant="outline" className="text-xs">+{outOfStockProducts.length - 8} more</Badge>
                  )}
                </div>
              </div>
            )}
            {lowStockProducts.length > 0 && (
              <div>
                <p className="text-xs font-bold text-amber-600 mb-2">Low Stock ({lowStockProducts.length})</p>
                <div className="flex flex-wrap gap-1.5">
                  {lowStockProducts.slice(0, 8).map(p => (
                    <Badge key={p.id} variant="secondary" className="text-xs font-medium">
                      {p.name} ({p.stock_quantity})
                    </Badge>
                  ))}
                  {lowStockProducts.length > 8 && (
                    <Badge variant="outline" className="text-xs">+{lowStockProducts.length - 8} more</Badge>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Add Product', icon: Package, link: '/admin/products' },
          { label: 'Manage Banners', icon: Image, link: '/admin/banners' },
          { label: 'Flash Sales', icon: Zap, link: '/admin/flash-sales' },
          { label: 'Edit Icons', icon: Grid3X3, link: '/admin/icon-grid' },
        ].map(action => (
          <Link key={action.label} to={action.link}>
            <Card className="hover:shadow-md hover:border-primary/30 transition-all cursor-pointer group">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-9 h-9 bg-muted rounded-xl flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                  <action.icon className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                <span className="text-sm font-semibold">{action.label}</span>
                <ArrowRight className="w-4 h-4 ml-auto text-muted-foreground group-hover:text-primary transition-colors" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Flash Sale Products Preview */}
      {flashSaleProducts > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-bold">
              <Zap className="w-4 h-4 text-amber-500" />
              Flash Sale Products ({flashSaleProducts})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
              {products.filter(p => (p as any).is_flash_sale).slice(0, 6).map(product => (
                <div key={product.id} className="text-center group cursor-pointer">
                  <div className="aspect-square rounded-xl overflow-hidden bg-muted/30 border border-border/30 group-hover:border-primary/30 transition-all">
                    <img
                      src={product.image_url || '/placeholder.svg'}
                      alt={product.name}
                      className="w-full h-full object-contain p-2"
                    />
                  </div>
                  <p className="text-xs mt-1.5 truncate font-medium">{product.name}</p>
                  <p className="text-xs font-black text-primary">KSh {product.price.toLocaleString()}</p>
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
