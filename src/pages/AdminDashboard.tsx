import React from 'react';
import { Routes, Route } from 'react-router-dom';
import AdminSidebar from '@/components/Admin/AdminSidebar';
import AdminHeader from '@/components/Admin/AdminHeader';
import AdminProtectedRoute from '@/components/Security/AdminProtectedRoute';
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
import EnterpriseDashboard from '@/components/Admin/Enterprise/EnterpriseDashboard';
import StaffManagement from '@/components/Admin/Enterprise/StaffManagement';
import PaymentsManagement from '@/components/Admin/Enterprise/PaymentsManagement';
import OrdersLifecycle from '@/components/Admin/Enterprise/OrdersLifecycle';
import ReportsAnalytics from '@/components/Admin/Enterprise/ReportsAnalytics';
import AuditLogs from '@/components/Admin/Enterprise/AuditLogs';
import SecurityDashboard from '@/components/Admin/SecurityDashboard';

const AdminDashboard = () => {
  return (
    <AdminProtectedRoute>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <AdminHeader />
        
        <div className="flex">
          <AdminSidebar />
          
          <main className="flex-1 lg:ml-64 pt-20 p-4 md:p-6">
            <Routes>
              <Route index element={<EnterpriseDashboard />} />
              <Route path="orders-lifecycle" element={<OrdersLifecycle />} />
              <Route path="products" element={<ProductsAdmin />} />
              <Route path="categories" element={<CategoriesAdmin />} />
              <Route path="inventory" element={<InventoryAdmin />} />
              <Route path="bulk-inventory" element={<BulkInventoryEditor />} />
              <Route path="orders" element={<OrdersAdmin />} />
              <Route path="customers" element={<CustomersAdmin />} />
              <Route path="customer-insights" element={<CustomerInsights />} />
              <Route path="users" element={<UsersAdmin />} />
              <Route path="staff" element={<StaffManagement />} />
              <Route path="payments" element={<PaymentsManagement />} />
              <Route path="analytics" element={<SalesAnalytics />} />
              <Route path="reports" element={<ReportsAnalytics />} />
              <Route path="audit-logs" element={<AuditLogs />} />
              <Route path="coupons" element={<CouponsAdmin />} />
              <Route path="reviews" element={<ReviewModeration />} />
              <Route path="live-chat" element={<LiveChatAdmin />} />
              <Route path="bulk" element={<BulkOperations />} />
              <Route path="settings" element={<SettingsAdmin />} />
              <Route path="security" element={<SecurityDashboard />} />
            </Routes>
          </main>
        </div>
      </div>
    </AdminProtectedRoute>
  );
};

export default AdminDashboard;