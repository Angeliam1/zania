import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface SalesDetailTabsProps {
  topProducts: Array<{ product_name: string; quantity_sold: number; revenue: number }>;
  dailySales: Array<{ date: string; revenue: number; orders: number }>;
}

const SalesDetailTabs = ({ topProducts, dailySales }: SalesDetailTabsProps) => (
  <Tabs defaultValue="products" className="space-y-4">
    <TabsList>
      <TabsTrigger value="products">Top Products</TabsTrigger>
      <TabsTrigger value="daily">Daily Sales</TabsTrigger>
    </TabsList>

    <TabsContent value="products">
      <Card className="border-border/50">
        <CardHeader><CardTitle>Best Selling Products</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Qty Sold</TableHead>
                <TableHead>Revenue</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topProducts?.map((product, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{product.product_name}</TableCell>
                  <TableCell>{product.quantity_sold}</TableCell>
                  <TableCell>KSh {product.revenue.toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </TabsContent>

    <TabsContent value="daily">
      <Card className="border-border/50">
        <CardHeader><CardTitle>Daily Sales Performance</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Orders</TableHead>
                <TableHead>Revenue</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dailySales?.map((day) => (
                <TableRow key={day.date}>
                  <TableCell>{day.date}</TableCell>
                  <TableCell>{day.orders}</TableCell>
                  <TableCell>KSh {day.revenue.toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </TabsContent>
  </Tabs>
);

export default SalesDetailTabs;
