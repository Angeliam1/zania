import React from 'react';
import { Link } from 'react-router-dom';
import { Grid3X3 } from 'lucide-react';
import { useCategories } from '@/hooks/useCategories';
import { Skeleton } from '@/components/ui/skeleton';

const CategoriesShowcase = () => {
  const { categories, loading } = useCategories();

  if (loading) {
    return (
      <section className="px-3 md:px-4 lg:px-6 py-5">
        <div className="bg-card rounded-xl border border-border/30 p-4">
          <Skeleton className="h-5 w-36 mb-4" />
          <div className="flex gap-5 overflow-x-auto">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="flex flex-col items-center gap-2 shrink-0">
                <Skeleton className="w-16 h-16 rounded-xl" />
                <Skeleton className="w-14 h-3" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (categories.length === 0) return null;

  return (
    <section className="px-3 md:px-4 lg:px-6 py-4">
      <div className="bg-card rounded-xl border border-border/30 p-4 shadow-sm">
        <h2 className="text-sm md:text-base font-bold text-foreground mb-4">Shop By Category</h2>
        <div className="flex gap-4 md:gap-6 overflow-x-auto scrollbar-hide pb-1">
          {categories.slice(0, 8).map((category) => (
            <Link
              key={category.id}
              to={`/products/category/${encodeURIComponent(category.name)}`}
              className="flex flex-col items-center gap-2 shrink-0 group min-w-[64px]"
            >
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-xl bg-muted/40 border border-border/30 overflow-hidden group-hover:border-accent/50 transition-all group-hover:shadow-md">
                {category.image_url ? (
                  <img
                    src={category.image_url}
                    alt={category.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Grid3X3 className="w-6 h-6 text-muted-foreground" />
                  </div>
                )}
              </div>
              <span className="text-[11px] md:text-xs font-medium text-foreground/70 text-center leading-tight line-clamp-2 group-hover:text-accent transition-colors">
                {category.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoriesShowcase;
