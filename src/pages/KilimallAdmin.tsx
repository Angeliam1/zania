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
  Download,
  DollarSign,
  ChevronDown,
  ChevronRight,
  Clock,
  Activity,
  Edit3
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

// Admin Components
import AdminDashboardHome from '@/components/Admin/Dashboard/AdminDashboardHome';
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
import CommissionsPayouts from '@/components/Admin/CommissionsPayouts';
import SecurityDashboard from '@/components/Admin/SecurityDashboard';
import OrdersLifecycle from '@/components/Admin/Enterprise/OrdersLifecycle';
import ReportsAnalytics from '@/components/Admin/Enterprise/ReportsAnalytics';
import CustomerInsights from '@/components/Admin/CustomerInsights';
import InventoryAdmin from '@/components/Admin/InventoryAdmin';

interface NavGroup {
  label: string;
  items: { path: string; icon: any; label: string; exact?: boolean }[];
}

const navGroups: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { path: '/admin', icon: LayoutDashboard, label: 'Dashboard', exact: true },
      { path: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
      { path: '/admin/reports', icon: FileText, label: 'Reports' },
    ],
  },
  {
    label: 'Catalog',
    items: [
      { path: '/admin/products', icon: Package, label: 'Products' },
      { path: '/admin/categories', icon: FolderTree, label: 'Categories' },
      { path: '/admin/inventory', icon: Package, label: 'Inventory' },
      { path: '/admin/bulk-inventory', icon: Edit3, label: 'Bulk Inventory' },
      { path: '/admin/bulk-products', icon: FolderInput, label: 'Bulk Operations' },
      { path: '/admin/bulk-upload', icon: Upload, label: 'CSV Upload' },
      { path: '/admin/bulk-images', icon: ImageIcon, label: 'Bulk Images' },
    ],
  },
  {
    label: 'Orders & Customers',
    items: [
      { path: '/admin/orders', icon: ShoppingCart, label: 'Orders' },
      { path: '/admin/orders-lifecycle', icon: Clock, label: 'Order Lifecycle' },
      { path: '/admin/customers', icon: Users, label: 'Customers' },
      { path: '/admin/customer-insights', icon: Activity, label: 'Customer Insights' },
    ],
  },
  {
    label: 'Vendors & Finance',
    items: [
      { path: '/admin/vendors', icon: Store, label: 'Vendors' },
      { path: '/admin/commissions', icon: DollarSign, label: 'Commissions & Payouts' },
      { path: '/admin/payments', icon: CreditCard, label: 'Payments' },
      { path: '/admin/bnpl', icon: CreditCard, label: 'BNPL Plans' },
    ],
  },
  {
    label: 'Marketing',
    items: [
      { path: '/admin/banners', icon: Image, label: 'Banners' },
      { path: '/admin/flash-sales', icon: Zap, label: 'Flash Sales' },
      { path: '/admin/icon-grid', icon: Grid3X3, label: 'Icon Grid' },
      { path: '/admin/coupons', icon: Ticket, label: 'Coupons' },
      { path: '/admin/loyalty', icon: Crown, label: 'Loyalty Tiers' },
      { path: '/admin/reviews', icon: Star, label: 'Reviews' },
    ],
  },
  {
    label: 'System',
    items: [
      { path: '/admin/staff', icon: Shield, label: 'Staff & Roles' },
      { path: '/admin/live-chat', icon: MessageCircle, label: 'Live Chat' },
      { path: '/admin/audit-logs', icon: FileText, label: 'Audit Logs' },
      { path: '/admin/security', icon: Shield, label: 'Security' },
      { path: '/admin/settings', icon: Settings, label: 'Settings' },
    ],
  },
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

  if (!user) return <Navigate to="/auth" replace />;
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center p-8">
          <h1 className="text-2xl font-bold text-destructive mb-4">Access Denied</h1>
          <p className="text-muted-foreground mb-6">You don't have permission to access this page.</p>
          <Link to="/"><Button>Go Home</Button></Link>
        </div>
      </div>
    );
  }

  const SidebarNav = ({ mobile = false }: { mobile?: boolean }) => (
    <div className="flex flex-col h-full bg-card border-r border-border">
      {/* Header */}
      <div className="p-4 border-b border-border flex-shrink-0">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">Z</span>
          </div>
          <div>
            <span className="font-bold text-lg">ZANIA</span>
            <p className="text-[10px] text-muted-foreground leading-tight">Admin Panel</p>
          </div>
        </Link>
      </div>

      {/* Nav Groups */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-4">
        {navGroups.map((group) => {
          const hasActive = group.items.some(item =>
            item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path)
          );

          return (
            <Collapsible key={group.label} defaultOpen={hasActive || group.label === 'Overview'}>
              <CollapsibleTrigger className="flex items-center justify-between w-full px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors">
                {group.label}
                <ChevronDown className="w-3 h-3 transition-transform ui-open:rotate-180" />
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-0.5 mt-1">
                {group.items.map((item) => {
                  const isActive = item.exact
                    ? location.pathname === item.path
                    : location.pathname.startsWith(item.path) && item.path !== '/admin';

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => mobile && setSidebarOpen(false)}
                      className={cn(
                        'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors',
                        isActive
                          ? 'bg-primary text-primary-foreground font-medium'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                      )}
                    >
                      <item.icon className="w-4 h-4 flex-shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </CollapsibleContent>
            </Collapsible>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-border flex-shrink-0">
        <Button
          variant="ghost"
          className="w-full justify-start gap-2 text-muted-foreground hover:text-destructive text-sm"
          onClick={logout}
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <div className="hidden md:flex flex-col w-64 flex-shrink-0 fixed left-0 top-0 bottom-0 z-40">
        <SidebarNav />
      </div>

      {/* Mobile Sidebar */}
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetContent side="left" className="p-0 w-64">
          <SidebarNav mobile />
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <div className="flex-1 flex flex-col md:ml-64 min-h-screen">
        {/* Mobile Header */}
        <header className="md:hidden bg-card border-b border-border p-4 flex items-center justify-between sticky top-0 z-30">
          <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(true)}>
            <Menu className="w-5 h-5" />
          </Button>
          <span className="font-bold">ZANIA Admin</span>
          <div className="w-10" />
        </header>

        {/* Content */}
        <main className="flex-1 p-4 md:p-6 overflow-x-hidden">
          <Routes>
            <Route index element={<AdminDashboardHome />} />
            <Route path="orders" element={<OrdersAdmin />} />
            <Route path="orders-lifecycle" element={<OrdersLifecycle />} />
            <Route path="customers" element={<CustomersAdmin />} />
            <Route path="customer-insights" element={<CustomerInsights />} />
            <Route path="analytics" element={<SalesAnalytics />} />
            <Route path="reports" element={<ReportsAnalytics />} />
            <Route path="banners" element={<BannerManager />} />
            <Route path="flash-sales" element={<FlashSaleManager />} />
            <Route path="icon-grid" element={<IconGridManager />} />
            <Route path="categories" element={<CategoryManager />} />
            <Route path="products" element={<ProductManager />} />
            <Route path="inventory" element={<InventoryAdmin />} />
            <Route path="bulk-inventory" element={<BulkInventoryEditor />} />
            <Route path="bulk-products" element={<BulkProductManager />} />
            <Route path="bulk-upload" element={<BulkProductUpload />} />
            <Route path="bulk-images" element={<BulkImageUpload />} />
            <Route path="vendors" element={<VendorsManager />} />
            <Route path="commissions" element={<CommissionsPayouts />} />
            <Route path="coupons" element={<CouponsAdmin />} />
            <Route path="bnpl" element={<BNPLManager />} />
            <Route path="loyalty" element={<LoyaltyManager />} />
            <Route path="reviews" element={<ReviewModeration />} />
            <Route path="live-chat" element={<LiveChatAdmin />} />
            <Route path="staff" element={<StaffManagement />} />
            <Route path="payments" element={<PaymentsManagement />} />
            <Route path="audit-logs" element={<AuditLogs />} />
            <Route path="security" element={<SecurityDashboard />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="migrate" element={<OldSiteMigration />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default KilimallAdmin;
