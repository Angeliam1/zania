import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, DollarSign, ShoppingCart, Package, AlertTriangle } from 'lucide-react';

interface KPICardsProps {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  revenueGrowth: number;
  ordersGrowth: number;
  lowStockCount: number;
}

const KPICards = ({ totalRevenue, totalOrders, averageOrderValue, revenueGrowth, ordersGrowth, lowStockCount }: KPICardsProps) => {
  const GrowthIndicator = ({ value }: { value: number }) => (
    <div className="flex items-center text-xs">
      {value >= 0 ? (
        <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
      ) : (
        <TrendingDown className="h-3 w-3 text-destructive mr-1" />
      )}
      <span className={value >= 0 ? 'text-green-500' : 'text-destructive'}>
        {value.toFixed(1)}%
      </span>
      <span className="text-muted-foreground ml-1">from last period</span>
    </div>
  );

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="border-border/50 bg-gradient-to-br from-card to-card/80">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <DollarSign className="h-4 w-4 text-primary" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">KSh {totalRevenue.toLocaleString()}</div>
          <GrowthIndicator value={revenueGrowth} />
        </CardContent>
      </Card>

      <Card className="border-border/50 bg-gradient-to-br from-card to-card/80">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Total Orders</CardTitle>
          <div className="h-8 w-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
            <ShoppingCart className="h-4 w-4 text-blue-500" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalOrders}</div>
          <GrowthIndicator value={ordersGrowth} />
        </CardContent>
      </Card>

      <Card className="border-border/50 bg-gradient-to-br from-card to-card/80">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Avg. Order Value</CardTitle>
          <div className="h-8 w-8 rounded-lg bg-green-500/10 flex items-center justify-center">
            <Package className="h-4 w-4 text-green-500" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">KSh {averageOrderValue.toFixed(0)}</div>
        </CardContent>
      </Card>

      <Card className="border-border/50 bg-gradient-to-br from-orange-50/50 to-card dark:from-orange-950/20">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-orange-600 dark:text-orange-400">Low Stock Alert</CardTitle>
          <div className="h-8 w-8 rounded-lg bg-orange-500/10 flex items-center justify-center">
            <AlertTriangle className="h-4 w-4 text-orange-500" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">{lowStockCount}</div>
          <p className="text-xs text-orange-600/80 dark:text-orange-400/80">items need restocking</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default KPICards;
