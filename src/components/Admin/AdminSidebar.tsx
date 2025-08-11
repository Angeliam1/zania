import React from 'react';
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
  MessageCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

const sidebarItems = [
  {
    title: 'Dashboard',
    href: '/admin',
    icon: LayoutDashboard,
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
    title: 'Users',
    href: '/admin/users',
    icon: UserCheck,
  },
  {
    title: 'Analytics',
    href: '/admin/analytics',
    icon: TrendingUp,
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
    title: 'Settings',
    href: '/admin/settings',
    icon: Settings,
  },
];

const AdminSidebar = () => {
  return (
    <aside className="fixed left-0 top-16 h-full w-64 bg-gray-900 dark:bg-gray-950 border-r border-gray-800 z-30">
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