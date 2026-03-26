import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Grid3X3, ChevronRight, ArrowLeft } from 'lucide-react';
import { useCategories } from '@/hooks/useCategories';

const CategoriesShowcase = () => {
  const { categories } = useCategories();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (categories.length === 0) return null;

  const topLevel = categories.filter(c => !c.parent_id);

  return (
    <div className="mt-3">
      <div className="bg-card border border-border/30 rounded-xl overflow-hidden shadow-sm">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border/20 bg-muted/30">
          <h2 className="text-sm font-black text-foreground">
            {expandedId ? categories.find(c => c.id === expandedId)?.name || 'Subcategories' : 'Shop by Category'}
          </h2>
          {expandedId ? (
            <button onClick={() => setExpandedId(null)} className="text-[11px] font-bold text-accent hover:underline flex items-center gap-0.5">
              <ArrowLeft className="w-3 h-3" /> All Categories
            </button>
          ) : (
            <Link to="/products" className="text-[11px] font-bold text-accent hover:underline flex items-center gap-0.5">
              View All <ChevronRight className="w-3 h-3" />
            </Link>
          )}
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-px bg-border/20 p-px">
          {(expandedId
            ? categories.filter(c => c.parent_id === expandedId)
            : topLevel.slice(0, 12)
          ).map((cat) => {
            const hasSubs = !expandedId && categories.some(c => c.parent_id === cat.id);
            const Wrapper = hasSubs ? 'button' : Link;
            const wrapperProps = hasSubs
              ? { onClick: () => setExpandedId(cat.id) }
              : { to: `/products/category/${encodeURIComponent(cat.name)}` };

            return (
              <Wrapper
                key={cat.id}
                {...(wrapperProps as any)}
                className="group flex flex-col items-center gap-2 p-3 bg-card hover:bg-muted/40 transition-all duration-200 relative"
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
                {hasSubs && (
                  <ChevronRight className="w-3 h-3 text-muted-foreground absolute top-1 right-1" />
                )}
              </Wrapper>
            );
          })}
          {expandedId && categories.filter(c => c.parent_id === expandedId).length === 0 && (
            <Link
              to={`/products/category/${encodeURIComponent(categories.find(c => c.id === expandedId)?.name || '')}`}
              className="col-span-full flex items-center justify-center p-4 text-xs text-accent font-medium hover:underline"
            >
              Browse all products in this category →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default CategoriesShowcase;
