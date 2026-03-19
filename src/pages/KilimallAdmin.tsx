import React, { useState } from 'react';
import { Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { useAuth } from '@/context/AuthContext';
import { 
  LayoutDashboard,
  Image as ImageIcon,
  Image, 
  Zap, 
  Grid3X3, 
  Package, 
  Settings,
  LogOut,
  Menu,
  FolderTree,
  FolderInput,
  ShoppingCart,
  BarChart3,
  Ticket,
  Star,
  Crown,
  Users,
  Shield,
  CreditCard,
  MessageCircle,
  Store,
  FileText,
  Upload,
  Download
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';

// Admin Components
import DashboardOverview from '@/components/KilimallAdmin/DashboardOverview';
import BannerManager from '@/components/KilimallAdmin/BannerManager';
import FlashSaleManager from '@/components/KilimallAdmin/FlashSaleManager';
import IconGridManager from '@/components/KilimallAdmin/IconGridManager';
import ProductManager from '@/components/KilimallAdmin/ProductManager';
import CategoryManager from '@/components/KilimallAdmin/CategoryManager';
import BulkProductManager from '@/components/KilimallAdmin/BulkProductManager';
import AdminSettings from '@/components/KilimallAdmin/AdminSettings';
import OrdersAdmin from '@/components/Admin/OrdersAdmin';
import SalesAnalytics from '@/components/Admin/SalesAnalytics';
import { CouponsAdmin } from '@/components/Admin/CouponsAdmin';
import ReviewModeration from '@/components/Admin/ReviewModeration';
import BulkInventoryEditor from '@/components/Admin/BulkInventoryEditor';
import LoyaltyManager from '@/components/KilimallAdmin/LoyaltyManager';
import StaffManagement from '@/components/Admin/Enterprise/StaffManagement';
import CustomersAdmin from '@/components/Admin/CustomersAdmin';
import AuditLogs from '@/components/Admin/Enterprise/AuditLogs';
import PaymentsManagement from '@/components/Admin/Enterprise/PaymentsManagement';
import LiveChatAdmin from '@/components/Admin/LiveChatAdmin';
import VendorsManager from '@/components/KilimallAdmin/VendorsManager';
import BNPLManager from '@/components/KilimallAdmin/BNPLManager';
import BulkProductUpload from '@/components/KilimallAdmin/BulkProductUpload';
import OldSiteMigration from '@/components/KilimallAdmin/OldSiteMigration';
import BulkImageUpload from '@/components/KilimallAdmin/BulkImageUpload';

const navItems = [
  { path: '/admin', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { path: '/admin/orders', icon: ShoppingCart, label: 'Orders' },
  { path: '/admin/customers', icon: Users, label: 'Customers' },
  { path: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
  { path: '/admin/banners', icon: Image, label: 'Banners' },
  { path: '/admin/flash-sales', icon: Zap, label: 'Flash Sales' },
  { path: '/admin/icon-grid', icon: Grid3X3, label: 'Icon Grid' },
  { path: '/admin/categories', icon: FolderTree, label: 'Categories' },
  { path: '/admin/products', icon: Package, label: 'Products' },
  { path: '/admin/bulk-products', icon: FolderInput, label: 'Bulk Operations' },
  { path: '/admin/inventory', icon: Package, label: 'Bulk Inventory' },
  { path: '/admin/bulk-upload', icon: Upload, label: 'CSV Upload' },
  { path: '/admin/migrate', icon: Download, label: 'Migrate Old Site' },
  { path: '/admin/bulk-images', icon: ImageIcon, label: 'Bulk Images' },
  { path: '/admin/vendors', icon: Store, label: 'Vendors' },
  { path: '/admin/coupons', icon: Ticket, label: 'Coupons' },
  { path: '/admin/bnpl', icon: CreditCard, label: 'BNPL' },
  { path: '/admin/loyalty', icon: Crown, label: 'Loyalty Tiers' },
  { path: '/admin/reviews', icon: Star, label: 'Reviews' },
  { path: '/admin/live-chat', icon: MessageCircle, label: 'Live Chat' },
  { path: '/admin/staff', icon: Shield, label: 'Staff' },
  { path: '/admin/payments', icon: CreditCard, label: 'Payments' },
  { path: '/admin/audit-logs', icon: FileText, label: 'Audit Logs' },
  { path: '/admin/settings', icon: Settings, label: 'Settings' },
];

const KilimallAdmin = () => {
  const { isAdmin, loading } = useAdminAuth();
  const { user, logout } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center p-8">
          <h1 className="text-2xl font-bold text-destructive mb-4">Access Denied</h1>
          <p className="text-muted-foreground mb-6">You don't have permission to access this page.</p>
          <Link to="/">
            <Button>Go Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  const Sidebar = ({ mobile = false }: { mobile?: boolean }) => (
    <div className={`${mobile ? '' : 'hidden md:flex'} flex-col w-64 bg-card border-r border-border h-full`}>
      <div className="p-4 border-b border-border">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-primary-foreground font-bold">Z</span>
          </div>
          <span className="font-bold text-lg">ZANIA</span>
        </Link>
        <p className="text-xs text-muted-foreground mt-1">Admin Dashboard</p>
      </div>
      
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const isActive = item.exact 
            ? location.pathname === item.path
            : location.pathname.startsWith(item.path);
          
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => mobile && setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border">
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-muted-foreground hover:text-destructive"
          onClick={logout}
        >
          <LogOut className="w-5 h-5" />
          <span>Sign Out</span>
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <div className="hidden md:flex flex-col w-64 flex-shrink-0 fixed left-0 top-0 bottom-0 z-40 overflow-y-auto">
        <Sidebar />
      </div>

      {/* Mobile Sidebar */}
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetContent side="left" className="p-0 w-64">
          <Sidebar mobile />
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <div className="flex-1 flex flex-col md:ml-64 min-h-screen">
        {/* Mobile Header */}
        <header className="md:hidden bg-card border-b border-border p-4 flex items-center justify-between sticky top-0 z-30">
          <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(true)}>
            <Menu className="w-5 h-5" />
          </Button>
          <span className="font-bold">Admin</span>
          <div className="w-10" />
        </header>

        {/* Content — fully scrollable */}
        <main className="flex-1 p-4 md:p-6 overflow-x-hidden">
          <Routes>
            <Route index element={<DashboardOverview />} />
            <Route path="orders" element={<OrdersAdmin />} />
            <Route path="customers" element={<CustomersAdmin />} />
            <Route path="analytics" element={<SalesAnalytics />} />
            <Route path="banners" element={<BannerManager />} />
            <Route path="flash-sales" element={<FlashSaleManager />} />
            <Route path="icon-grid" element={<IconGridManager />} />
            <Route path="categories" element={<CategoryManager />} />
            <Route path="products" element={<ProductManager />} />
            <Route path="bulk-products" element={<BulkProductManager />} />
            <Route path="inventory" element={<BulkInventoryEditor />} />
            <Route path="bulk-upload" element={<BulkProductUpload />} />
            <Route path="migrate" element={<OldSiteMigration />} />
            <Route path="bulk-images" element={<BulkImageUpload />} />
            <Route path="vendors" element={<VendorsManager />} />
            <Route path="coupons" element={<CouponsAdmin />} />
            <Route path="bnpl" element={<BNPLManager />} />
            <Route path="loyalty" element={<LoyaltyManager />} />
            <Route path="reviews" element={<ReviewModeration />} />
            <Route path="live-chat" element={<LiveChatAdmin />} />
            <Route path="staff" element={<StaffManagement />} />
            <Route path="payments" element={<PaymentsManagement />} />
            <Route path="audit-logs" element={<AuditLogs />} />
            <Route path="settings" element={<AdminSettings />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default KilimallAdmin;
