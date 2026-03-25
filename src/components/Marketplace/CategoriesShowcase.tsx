import React from 'react';
import { Link } from 'react-router-dom';
import { Grid3X3, ChevronRight } from 'lucide-react';
import { useCategories } from '@/hooks/useCategories';

const CategoriesShowcase = () => {
  const { categories } = useCategories();

  if (categories.length === 0) return null;

  return (
    <div className="mt-3">
      <div className="bg-card border border-border/30 rounded-xl overflow-hidden shadow-sm">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border/20 bg-muted/30">
          <h2 className="text-sm font-black text-foreground">Shop by Category</h2>
          <Link to="/products" className="text-[11px] font-bold text-accent hover:underline flex items-center gap-0.5">
            View All <ChevronRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-px bg-border/20 p-px">
          {categories.slice(0, 12).map((cat) => (
            <Link
              key={cat.id}
              to={`/products/category/${encodeURIComponent(cat.name)}`}
              className="group flex flex-col items-center gap-2 p-3 bg-card hover:bg-muted/40 transition-all duration-200"
            >
              {cat.image_url ? (
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-muted/30 shadow-sm ring-1 ring-border/20">
                  <img
                    src={cat.image_url}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
              ) : (
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center shadow-sm">
                  <Grid3X3 className="w-5 h-5 text-accent" />
                </div>
              )}
              <span className="text-[10px] font-semibold text-foreground/80 text-center line-clamp-2 leading-tight group-hover:text-accent transition-colors">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategoriesShowcase;
