import React from 'react';
import { Link } from 'react-router-dom';
import { Grid3X3 } from 'lucide-react';
import { useCategories } from '@/hooks/useCategories';

const CategorySidebar = () => {
  const { categories } = useCategories();

  return (
    <div className="hidden lg:block w-[200px] shrink-0">
      <div className="bg-card border border-border/40 rounded-lg overflow-hidden sticky top-[110px]">
        <div className="bg-primary text-primary-foreground text-[11px] font-bold px-3 py-2 uppercase tracking-wider">
          Categories
        </div>
        <div className="divide-y divide-border/30">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/products/category/${encodeURIComponent(cat.name)}`}
              className="flex items-center gap-2 px-3 py-2 text-[11px] font-medium text-foreground/80 hover:bg-accent/5 hover:text-accent transition-colors"
            >
              {cat.image_url ? (
                <img src={cat.image_url} alt={cat.name} className="w-5 h-5 rounded object-cover" />
              ) : (
                <Grid3X3 className="w-4 h-4 text-muted-foreground" />
              )}
              <span className="truncate">{cat.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategorySidebar;
