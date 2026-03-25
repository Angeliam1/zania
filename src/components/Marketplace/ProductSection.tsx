import React, { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { Product } from '@/types';
import MarketplaceProductCard from './MarketplaceProductCard';
import { cn } from '@/lib/utils';

interface Props {
  title: string;
  products: Product[];
  viewAllLink?: string;
  icon?: React.ReactNode;
}

const ProductSection: React.FC<Props> = ({ title, products, viewAllLink, icon }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  };

  useEffect(() => {
    checkScroll();
    const el = scrollRef.current;
    if (el) el.addEventListener('scroll', checkScroll, { passive: true });
    return () => el?.removeEventListener('scroll', checkScroll);
  }, [products]);

  const scroll = (dir: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    const amount = el.clientWidth * 0.8;
    el.scrollBy({ left: dir === 'left' ? -amount : amount, behavior: 'smooth' });
  };

  if (products.length === 0) return null;

  return (
    <div className="mt-5">
      <div className="bg-card border border-border/30 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
        {/* Header — Amazon-style with title left, arrows + see-all right */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border/20 bg-muted/30">
          <div className="flex items-center gap-2.5">
            {icon}
            <h2 className="text-sm font-black text-foreground tracking-tight">{title}</h2>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1">
              <button
                onClick={() => scroll('left')}
                disabled={!canScrollLeft}
                className={cn(
                  "w-8 h-8 rounded-full border flex items-center justify-center transition-all",
                  canScrollLeft
                    ? "bg-card hover:bg-muted text-foreground border-border/50 shadow-sm hover:shadow"
                    : "bg-muted/20 text-muted-foreground/20 border-transparent cursor-default"
                )}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => scroll('right')}
                disabled={!canScrollRight}
                className={cn(
                  "w-8 h-8 rounded-full border flex items-center justify-center transition-all",
                  canScrollRight
                    ? "bg-card hover:bg-muted text-foreground border-border/50 shadow-sm hover:shadow"
                    : "bg-muted/20 text-muted-foreground/20 border-transparent cursor-default"
                )}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            {viewAllLink && (
              <Link to={viewAllLink} className="text-accent text-[11px] font-bold flex items-center gap-0.5 hover:underline ml-1">
                SEE ALL <ChevronRight className="w-3 h-3" />
              </Link>
            )}
          </div>
        </div>

        {/* Horizontal scrolling product row */}
        <div className="relative group">
          <div
            ref={scrollRef}
            className="flex gap-3 overflow-x-auto scrollbar-hide p-4 snap-x snap-mandatory"
          >
            {products.slice(0, 20).map((p) => (
              <div
                key={p.id}
                className="snap-start shrink-0 w-[155px] sm:w-[175px] md:w-[195px] lg:w-[210px]"
              >
                <MarketplaceProductCard product={p} />
              </div>
            ))}
          </div>

          {/* Floating hover arrows — desktop */}
          {canScrollLeft && (
            <button
              onClick={() => scroll('left')}
              className="hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-card/95 backdrop-blur-sm border border-border/50 rounded-full items-center justify-center shadow-xl opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:bg-card"
            >
              <ChevronLeft className="w-5 h-5 text-foreground" />
            </button>
          )}
          {canScrollRight && (
            <button
              onClick={() => scroll('right')}
              className="hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-card/95 backdrop-blur-sm border border-border/50 rounded-full items-center justify-center shadow-xl opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:bg-card"
            >
              <ChevronRight className="w-5 h-5 text-foreground" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductSection;
