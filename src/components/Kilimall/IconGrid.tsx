import React from 'react';
import { Link } from 'react-router-dom';
import { useIconGrid } from '@/hooks/useIconGrid';
import { Skeleton } from '@/components/ui/skeleton';
import * as LucideIcons from 'lucide-react';

const IconGrid = () => {
  const { items, loading } = useIconGrid();

  if (loading) {
    return (
      <div className="bg-card mx-4 mt-4 rounded-xl p-4">
        <div className="grid grid-cols-4 gap-2">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <Skeleton className="w-12 h-12 rounded-full" />
              <Skeleton className="w-12 h-3" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const getIcon = (iconName: string | null) => {
    if (!iconName) return LucideIcons.Package;
    const Icon = (LucideIcons as any)[iconName] || LucideIcons.Package;
    return Icon;
  };

  return (
    <div className="bg-card mx-4 mt-4 rounded-xl p-4">
      <div className="grid grid-cols-4 gap-2">
        {items.map((item) => {
          const Icon = getIcon(item.icon_name);
          return (
            <Link
              key={item.id}
              to={item.link_url || '/products'}
              className="icon-grid-item"
            >
              <div 
                className="icon-circle"
                style={{ backgroundColor: item.bg_color || '#FFEBEE' }}
              >
                <Icon 
                  className="w-6 h-6" 
                  style={{ color: item.icon_color || '#D32F2F' }}
                />
              </div>
              <span className="text-xs font-medium text-center text-foreground">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default IconGrid;
