import React from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { Skeleton } from '@/components/ui/skeleton';
import AdminSidebar from '@/components/Admin/AdminSidebar';
import AdminHeader from '@/components/Admin/AdminHeader';
import DashboardOverview from '@/components/Admin/DashboardOverview';
import ProductsAdmin from '@/components/Admin/ProductsAdmin';
import CategoriesAdmin from '@/components/Admin/CategoriesAdmin';
import InventoryAdmin from '@/components/Admin/InventoryAdmin';
import SalesAnalytics from '@/components/Admin/SalesAnalytics';
import BulkOperations from '@/components/Admin/BulkOperations';
import OrdersAdmin from '@/components/Admin/OrdersAdmin';
import CustomersAdmin from '@/components/Admin/CustomersAdmin';
import CustomerInsights from '@/components/Admin/CustomerInsights';
import UsersAdmin from '@/components/Admin/UsersAdmin';
import SettingsAdmin from '@/components/Admin/SettingsAdmin';
import BulkImageUpload from '@/components/KilimallAdmin/BulkImageUpload';

const AdminBackend = () => {
  console.log('AdminBackend component loading...');
  const { user } = useAuth();
  const navigate = useNavigate();
  const { isAdmin, loading } = useAdminAuth();
  
  console.log('AdminBackend state:', { user: !!user, isAdmin, loading });

  // Redirect to auth if not logged in
  if (!user) {
    return <Navigate to="/auth?redirect=/admin" replace />;
  }

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <Skeleton className="h-8 w-64" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </div>
        </div>
      </div>
    );
  }

  // Redirect non-admin users
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
          <p className="text-gray-600 mb-6">You don't have permission to access the admin panel.</p>
          <button 
            onClick={() => navigate('/')}
            className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90"
          >
            Return to Homepage
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Admin Header */}
      <AdminHeader />
      
      <div className="flex">
        {/* Admin Sidebar */}
        <AdminSidebar />
        
        {/* Main Content Area */}
        <main className="flex-1 lg:ml-64 pt-20 p-4 md:p-6">
          <Routes>
            <Route index element={<DashboardOverview />} />
            <Route path="products" element={<ProductsAdmin />} />
            <Route path="categories" element={<CategoriesAdmin />} />
            <Route path="inventory" element={<InventoryAdmin />} />
            <Route path="orders" element={<OrdersAdmin />} />
            <Route path="customers" element={<CustomersAdmin />} />
            <Route path="customer-insights" element={<CustomerInsights />} />
            <Route path="users" element={<UsersAdmin />} />
            <Route path="analytics" element={<SalesAnalytics />} />
            <Route path="bulk" element={<BulkOperations />} />
            <Route path="bulk-images" element={<BulkImageUpload />} />
            <Route path="settings" element={<SettingsAdmin />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default AdminBackend;