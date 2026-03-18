import React from 'react';
import { Link } from 'react-router-dom';
import { Grid3X3 } from 'lucide-react';
import { useCategories } from '@/hooks/useCategories';

const CategoriesShowcase = () => {
  const { categories } = useCategories();

  if (categories.length === 0) return null;

  return (
    <div className="mt-3">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-sm font-bold text-foreground">Shop by Category</h2>
        <Link to="/products" className="text-[11px] font-semibold text-accent hover:underline">
          View All
        </Link>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
        {categories.slice(0, 12).map((cat) => (
          <Link
            key={cat.id}
            to={`/products/category/${encodeURIComponent(cat.name)}`}
            className="group flex flex-col items-center gap-1.5 p-3 bg-card border border-border/40 rounded-lg hover:border-accent/30 hover:shadow-md transition-all"
          >
            {cat.image_url ? (
              <img
                src={cat.image_url}
                alt={cat.name}
                className="w-10 h-10 rounded-lg object-cover group-hover:scale-110 transition-transform"
              />
            ) : (
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                <Grid3X3 className="w-5 h-5 text-accent" />
              </div>
            )}
            <span className="text-[10px] font-medium text-foreground/80 text-center line-clamp-2 leading-tight">
              {cat.name}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default CategoriesShowcase;
