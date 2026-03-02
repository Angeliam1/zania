import React from 'react';
import { Link } from 'react-router-dom';
import { useIconGrid } from '@/hooks/useIconGrid';
import { Skeleton } from '@/components/ui/skeleton';
import * as LucideIcons from 'lucide-react';

const IconGrid = () => {
  const { items, loading } = useIconGrid();

  if (loading) {
    return (
      <div className="mx-4 mt-4">
        <div className="grid grid-cols-4 gap-3">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-2 p-3">
              <Skeleton className="w-12 h-12 rounded-2xl" />
              <Skeleton className="w-14 h-3 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const getIcon = (iconName: string | null) => {
    if (!iconName) return LucideIcons.Package;
    return (LucideIcons as any)[iconName] || LucideIcons.Package;
  };

  return (
    <div className="mx-3 md:mx-4 mt-4">
      <div className="bg-card rounded-2xl p-3 shadow-sm border border-border/30">
        <div className="grid grid-cols-4 gap-1">
          {items.map((item) => {
            const Icon = getIcon(item.icon_name);
            return (
              <Link
                key={item.id}
                to={item.link_url || '/products'}
                className="flex flex-col items-center gap-1.5 p-3 rounded-xl hover:bg-muted/50 transition-all duration-200 group"
              >
                <div 
                  className="w-12 h-12 rounded-2xl flex items-center justify-center transition-transform duration-200 group-hover:scale-110 shadow-sm"
                  style={{ backgroundColor: item.bg_color || '#FFEBEE' }}
                >
                  <Icon 
                    className="w-5 h-5 transition-colors" 
                    style={{ color: item.icon_color || '#D32F2F' }}
                  />
                </div>
                <span className="text-[11px] font-medium text-center text-foreground/80 leading-tight line-clamp-1">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default IconGrid;
