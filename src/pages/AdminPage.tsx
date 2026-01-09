import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Package, Tags, BarChart3, TrendingUp, Upload, Tag } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductsAdmin from '@/components/Admin/ProductsAdmin';
import CategoriesAdmin from '@/components/Admin/CategoriesAdmin';
import InventoryAdmin from '@/components/Admin/InventoryAdmin';
import SalesAnalytics from '@/components/Admin/SalesAnalytics';
import BulkOperations from '@/components/Admin/BulkOperations';
import { CouponsAdmin } from '@/components/Admin/CouponsAdmin';
import AdminProtectedRoute from '@/components/Security/AdminProtectedRoute';

const AdminPage = () => {
  return (
    <AdminProtectedRoute>
      <div className="min-h-screen">
        <Header />
        
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-muted-foreground">Manage your store products and inventory</p>
          </div>

          <Tabs defaultValue="products" className="space-y-6">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="products" className="flex items-center gap-2">
                <Package className="h-4 w-4" />
                Products
              </TabsTrigger>
              <TabsTrigger value="categories" className="flex items-center gap-2">
                <Tags className="h-4 w-4" />
                Categories
              </TabsTrigger>
              <TabsTrigger value="inventory" className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Inventory
              </TabsTrigger>
              <TabsTrigger value="coupons" className="flex items-center gap-2">
                <Tag className="h-4 w-4" />
                Coupons
              </TabsTrigger>
              <TabsTrigger value="analytics" className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Analytics
              </TabsTrigger>
              <TabsTrigger value="bulk" className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Bulk Ops
              </TabsTrigger>
            </TabsList>

            <TabsContent value="products">
              <ProductsAdmin />
            </TabsContent>

            <TabsContent value="categories">
              <CategoriesAdmin />
            </TabsContent>

            <TabsContent value="inventory">
              <InventoryAdmin />
            </TabsContent>

            <TabsContent value="coupons">
              <CouponsAdmin />
            </TabsContent>

            <TabsContent value="analytics">
              <SalesAnalytics />
            </TabsContent>

            <TabsContent value="bulk">
              <BulkOperations />
            </TabsContent>
          </Tabs>
        </div>
        
        <Footer />
      </div>
    </AdminProtectedRoute>
  );
};

export default AdminPage;