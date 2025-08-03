import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { AlertTriangle, TrendingDown, Package } from 'lucide-react';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';

const InventoryAdmin = () => {
  const { products, loading } = useDatabaseProducts();

  if (loading) {
    return <div>Loading inventory...</div>;
  }

  const lowStockProducts = products?.filter(p => p.stock_quantity <= p.min_stock_level) || [];
  const totalProducts = products?.length || 0;
  const totalValue = products?.reduce((sum, p) => sum + (p.price * p.stock_quantity), 0) || 0;
  const averageStock = products?.reduce((sum, p) => sum + p.stock_quantity, 0) / totalProducts || 0;

  const getStockStatus = (current: number, minimum: number) => {
    if (current === 0) return { label: 'Out of Stock', variant: 'destructive' as const };
    if (current <= minimum) return { label: 'Low Stock', variant: 'destructive' as const };
    if (current <= minimum * 2) return { label: 'Medium Stock', variant: 'secondary' as const };
    return { label: 'Good Stock', variant: 'default' as const };
  };

  const getStockPercentage = (current: number, minimum: number) => {
    const target = minimum * 3; // Consider 3x minimum as "full stock"
    return Math.min((current / target) * 100, 100);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Inventory Overview</h2>
        <p className="text-muted-foreground">Monitor stock levels and inventory value</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProducts}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{lowStockProducts.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Inventory Value</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">KSh {totalValue.toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Stock</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(averageStock)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Low Stock Alert */}
      {lowStockProducts.length > 0 && (
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Low Stock Alert ({lowStockProducts.length} items)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {lowStockProducts.slice(0, 5).map((product) => (
                <div key={product.id} className="flex justify-between items-center p-2 bg-destructive/5 rounded">
                  <span className="font-medium">{product.name}</span>
                  <Badge variant="destructive">
                    {product.stock_quantity} left
                  </Badge>
                </div>
              ))}
              {lowStockProducts.length > 5 && (
                <p className="text-sm text-muted-foreground">
                  ...and {lowStockProducts.length - 5} more items
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Detailed Inventory Table */}
      <Card>
        <CardHeader>
          <CardTitle>Stock Levels</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Current Stock</TableHead>
                  <TableHead>Min Level</TableHead>
                  <TableHead>Stock Level</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Value</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products?.map((product) => {
                  const status = getStockStatus(product.stock_quantity, product.min_stock_level);
                  const percentage = getStockPercentage(product.stock_quantity, product.min_stock_level);
                  
                  return (
                    <TableRow key={product.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{product.name}</p>
                          <p className="text-sm text-muted-foreground">
                            KSh {product.price.toLocaleString()}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        {product.stock_quantity}
                      </TableCell>
                      <TableCell>{product.min_stock_level}</TableCell>
                      <TableCell>
                        <div className="space-y-2">
                          <Progress value={percentage} className="h-2" />
                          <p className="text-xs text-muted-foreground">
                            {Math.round(percentage)}% of target
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={status.variant}>
                          {status.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        KSh {(product.price * product.stock_quantity).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          
          {!products?.length && (
            <div className="text-center py-8">
              <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">No products found</h3>
              <p className="text-muted-foreground">Add products to monitor inventory</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default InventoryAdmin;