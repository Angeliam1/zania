import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AdminSidebar from '@/components/Admin/AdminSidebar';
import AdminHeader from '@/components/Admin/AdminHeader';
import AdminProtectedRoute from '@/components/Security/AdminProtectedRoute';
import DashboardOverview from '@/components/Admin/DashboardOverview';
import ProductsAdmin from '@/components/Admin/ProductsAdmin';
import CategoriesAdmin from '@/components/Admin/CategoriesAdmin';
import InventoryAdmin from '@/components/Admin/InventoryAdmin';
import SalesAnalytics from '@/components/Admin/SalesAnalytics';
import BulkOperations from '@/components/Admin/BulkOperations';
import OrdersAdmin from '@/components/Admin/OrdersAdmin';
import CustomersAdmin from '@/components/Admin/CustomersAdmin';
import UsersAdmin from '@/components/Admin/UsersAdmin';
import SettingsAdmin from '@/components/Admin/SettingsAdmin';
import BulkInventoryEditor from '@/components/Admin/BulkInventoryEditor';
import ReviewModeration from '@/components/Admin/ReviewModeration';
import { CouponsAdmin } from '@/components/Admin/CouponsAdmin';
import LiveChatAdmin from '@/components/Admin/LiveChatAdmin';
import CustomerInsights from '@/components/Admin/CustomerInsights';

const AdminDashboard = () => {
  return (
    <AdminProtectedRoute>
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
              <Route path="bulk-inventory" element={<BulkInventoryEditor />} />
              <Route path="orders" element={<OrdersAdmin />} />
              <Route path="customers" element={<CustomersAdmin />} />
              <Route path="customer-insights" element={<CustomerInsights />} />
              <Route path="users" element={<UsersAdmin />} />
              <Route path="analytics" element={<SalesAnalytics />} />
              <Route path="coupons" element={<CouponsAdmin />} />
              <Route path="reviews" element={<ReviewModeration />} />
              <Route path="live-chat" element={<LiveChatAdmin />} />
              <Route path="bulk" element={<BulkOperations />} />
              <Route path="settings" element={<SettingsAdmin />} />
            </Routes>
          </main>
        </div>
      </div>
    </AdminProtectedRoute>
  );
};

export default AdminDashboard;