import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertTriangle } from 'lucide-react';

interface LowStockProduct {
  id: string;
  name: string;
  stock_quantity: number;
  min_stock_level: number;
}

interface LowStockTableProps {
  products: LowStockProduct[];
}

const LowStockTable = ({ products }: LowStockTableProps) => {
  if (!products || products.length === 0) return null;

  return (
    <Card className="border-orange-200 dark:border-orange-900/50">
      <CardHeader className="bg-orange-50/50 dark:bg-orange-950/20">
        <CardTitle className="flex items-center gap-2 text-orange-700 dark:text-orange-400">
          <AlertTriangle className="h-5 w-5" />
          Low Stock Alerts
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead className="text-right">Stock</TableHead>
              <TableHead className="text-right">Min Level</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => (
              <TableRow key={product.id}>
                <TableCell className="font-medium">{product.name}</TableCell>
                <TableCell className="text-right">{product.stock_quantity}</TableCell>
                <TableCell className="text-right">{product.min_stock_level}</TableCell>
                <TableCell>
                  {product.stock_quantity === 0 ? (
                    <Badge variant="destructive">Out of Stock</Badge>
                  ) : product.stock_quantity <= 2 ? (
                    <Badge className="bg-orange-500 hover:bg-orange-600 text-white">Critical</Badge>
                  ) : (
                    <Badge className="bg-yellow-500 hover:bg-yellow-600 text-white">Low</Badge>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default LowStockTable;
