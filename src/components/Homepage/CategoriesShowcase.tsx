import React from 'react';
import { Link } from 'react-router-dom';
import { Grid3X3, ArrowRight } from 'lucide-react';
import { useCategories } from '@/hooks/useCategories';
import { Skeleton } from '@/components/ui/skeleton';

const categoryGradients = [
  'from-rose-500/10 to-pink-500/5',
  'from-blue-500/10 to-cyan-500/5',
  'from-amber-500/10 to-orange-500/5',
  'from-emerald-500/10 to-teal-500/5',
  'from-violet-500/10 to-purple-500/5',
  'from-sky-500/10 to-indigo-500/5',
];

const CategoriesShowcase = () => {
  const { categories, loading } = useCategories();

  if (loading) {
    return (
      <section className="px-3 md:px-4 lg:px-6 py-6">
        <Skeleton className="h-7 w-48 mb-4" />
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      </section>
    );
  }

  if (categories.length === 0) return null;

  return (
    <section className="px-3 md:px-4 lg:px-6 py-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-primary/10 rounded-xl flex items-center justify-center">
            <Grid3X3 className="w-4 h-4 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-black text-foreground tracking-tight">Shop by Category</h2>
            <p className="text-xs text-muted-foreground">Find exactly what you need</p>
          </div>
        </div>
        <Link to="/products" className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
          All Categories <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
        {categories.slice(0, 6).map((category, index) => (
          <Link
            key={category.id}
            to={`/products/category/${encodeURIComponent(category.name)}`}
            className="group"
          >
            <div className={`bg-gradient-to-br ${categoryGradients[index % categoryGradients.length]} bg-card rounded-2xl p-4 border border-border/30 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center h-full`}>
              {category.image_url ? (
                <div className="w-14 h-14 rounded-2xl overflow-hidden mb-2.5 ring-2 ring-border/20 group-hover:ring-primary/30 transition-all">
                  <img
                    src={category.image_url}
                    alt={category.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    loading="lazy"
                  />
                </div>
              ) : (
                <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-2.5 group-hover:bg-primary/20 transition-colors">
                  <Grid3X3 className="w-6 h-6 text-primary" />
                </div>
              )}
              <span className="text-[11px] font-semibold text-foreground/80 leading-tight line-clamp-2 group-hover:text-primary transition-colors">
                {category.name}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default CategoriesShowcase;
