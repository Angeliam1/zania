import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  Tags, 
  BarChart3, 
  ShoppingCart, 
  Users, 
  UserCheck, 
  TrendingUp, 
  Upload, 
  Settings,
  Store,
  MessageCircle,
  Menu,
  X,
  Tag,
  Star,
  Edit3,
  Shield,
  CreditCard,
  FileText,
  Clock,
  Activity
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';

const sidebarItems = [
  {
    title: 'Dashboard',
    href: '/admin',
    icon: LayoutDashboard,
  },
  {
    title: 'Orders Lifecycle',
    href: '/admin/orders-lifecycle',
    icon: Clock,
  },
  {
    title: 'Products',
    href: '/admin/products',
    icon: Package,
  },
  {
    title: 'Categories',
    href: '/admin/categories',
    icon: Tags,
  },
  {
    title: 'Inventory',
    href: '/admin/inventory',
    icon: BarChart3,
  },
  {
    title: 'Bulk Inventory',
    href: '/admin/bulk-inventory',
    icon: Edit3,
  },
  {
    title: 'Orders',
    href: '/admin/orders',
    icon: ShoppingCart,
  },
  {
    title: 'Customers',
    href: '/admin/customers',
    icon: Users,
  },
  {
    title: 'Customer Insights',
    href: '/admin/customer-insights',
    icon: TrendingUp,
  },
  {
    title: 'Users',
    href: '/admin/users',
    icon: UserCheck,
  },
  {
    title: 'Staff & Roles',
    href: '/admin/staff',
    icon: Shield,
  },
  {
    title: 'Payments',
    href: '/admin/payments',
    icon: CreditCard,
  },
  {
    title: 'Coupons',
    href: '/admin/coupons',
    icon: Tag,
  },
  {
    title: 'Reviews',
    href: '/admin/reviews',
    icon: Star,
  },
  {
    title: 'Reports',
    href: '/admin/reports',
    icon: FileText,
  },
  {
    title: 'Analytics',
    href: '/admin/analytics',
    icon: TrendingUp,
  },
  {
    title: 'Audit Logs',
    href: '/admin/audit-logs',
    icon: Activity,
  },
  {
    title: 'Live Chat',
    href: '/admin/live-chat',
    icon: MessageCircle,
  },
  {
    title: 'Bulk Operations',
    href: '/admin/bulk',
    icon: Upload,
  },
  {
    title: 'Bulk Images',
    href: '/admin/bulk-images',
    icon: Upload,
  },
  {
    title: 'Security',
    href: '/admin/security',
    icon: Shield,
  },
  {
    title: 'Settings',
    href: '/admin/settings',
    icon: Settings,
  },
];

const AdminSidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const isMobile = useIsMobile();

  const toggleSidebar = () => setIsOpen(!isOpen);

  if (isMobile) {
    return (
      <>
        {/* Mobile Menu Button */}
        <button
          onClick={toggleSidebar}
          className="fixed top-4 left-4 z-50 lg:hidden bg-primary text-primary-foreground p-2 rounded-lg"
        >
          {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        {/* Mobile Overlay */}
        {isOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={() => setIsOpen(false)}
          />
        )}

        {/* Mobile Sidebar */}
        <aside className={cn(
          "fixed left-0 top-0 h-full w-64 bg-gray-900 dark:bg-gray-950 border-r border-gray-800 z-50 transform transition-transform duration-300 ease-in-out lg:hidden",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}>
          <div className="p-4 pt-16">
            {/* Store Info */}
            <div className="mb-6 p-3 bg-gray-800 rounded-lg">
              <div className="flex items-center space-x-2">
                <Store className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-white font-medium text-sm">Your Store</p>
                  <p className="text-gray-400 text-xs">Admin Panel</p>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <nav className="space-y-1">
              {sidebarItems.map((item) => (
                <NavLink
                  key={item.href}
                  to={item.href}
                  end={item.href === '/admin'}
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-primary text-primary-foreground'
                        : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                    )
                  }
                >
                  <item.icon className="h-5 w-5" />
                  <span>{item.title}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        </aside>
      </>
    );
  }

  // Desktop Sidebar
  return (
    <aside className="fixed left-0 top-16 h-full w-64 bg-gray-900 dark:bg-gray-950 border-r border-gray-800 z-30 hidden lg:block">
      <div className="p-4">
        {/* Store Info */}
        <div className="mb-6 p-3 bg-gray-800 rounded-lg">
          <div className="flex items-center space-x-2">
            <Store className="h-5 w-5 text-primary" />
            <div>
              <p className="text-white font-medium text-sm">Your Store</p>
              <p className="text-gray-400 text-xs">Admin Panel</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="space-y-1">
          {sidebarItems.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              end={item.href === '/admin'}
              className={({ isActive }) =>
                cn(
                  'flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                )
              }
            >
              <item.icon className="h-5 w-5" />
              <span>{item.title}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </aside>
  );
};

export default AdminSidebar;