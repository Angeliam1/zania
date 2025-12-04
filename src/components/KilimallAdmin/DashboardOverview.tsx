import React from 'react';
import { useAdminBanners } from '@/hooks/useBanners';
import { useAdminFlashSales } from '@/hooks/useFlashSales';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Image, Zap, Package, TrendingUp } from 'lucide-react';

const DashboardOverview = () => {
  const { banners } = useAdminBanners();
  const { flashSales } = useAdminFlashSales();
  const { products } = useDatabaseProducts();

  const stats = [
    { label: 'Active Banners', value: banners.filter(b => b.is_active).length, icon: Image, color: 'text-blue-500' },
    { label: 'Flash Sales', value: flashSales.filter(f => f.is_active).length, icon: Zap, color: 'text-yellow-500' },
    { label: 'Total Products', value: products.length, icon: Package, color: 'text-green-500' },
    { label: 'Low Stock', value: products.filter(p => p.stock_quantity < 10).length, icon: TrendingUp, color: 'text-red-500' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
                {stat.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default DashboardOverview;
