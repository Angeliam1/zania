import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Zap, ChevronRight } from 'lucide-react';
import { useFlashSales } from '@/hooks/useFlashSales';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import MarketplaceProductCard from './MarketplaceProductCard';
import { Skeleton } from '@/components/ui/skeleton';
import { convertDatabaseProductToProduct } from '@/utils/productUtils';

const FlashSaleBar = () => {
  const { flashSale, loading: flashLoading } = useFlashSales();
  const { products, loading: productsLoading } = useDatabaseProducts();
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    if (!flashSale?.end_time) return;
    const calc = () => {
      const diff = new Date(flashSale.end_time).getTime() - Date.now();
      if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
      return {
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      };
    };
    setTimeLeft(calc());
    const t = setInterval(() => setTimeLeft(calc()), 1000);
    return () => clearInterval(t);
  }, [flashSale?.end_time]);

  const markedFlash = products.filter(p => (p as any).is_flash_sale);
  const discounted = products.filter(p => p.old_price && p.old_price > p.price);
  const fallback = [...products].sort((a, b) => b.stock_quantity - a.stock_quantity).slice(0, 10);
  const flashProducts = (markedFlash.length > 0 ? markedFlash : discounted.length > 0 ? discounted : fallback)
    .slice(0, 10).map(convertDatabaseProductToProduct);

  if (flashLoading || productsLoading) {
    return (
      <div className="mt-3">
        <Skeleton className="h-8 w-full mb-2 rounded-sm" />
        <div className="flex gap-2 overflow-x-auto">{[...Array(5)].map((_, i) => <Skeleton key={i} className="w-32 h-48 shrink-0 rounded-sm" />)}</div>
      </div>
    );
  }

  const fmt = (n: number) => n.toString().padStart(2, '0');

  return (
    <div className="mt-3">
      {/* Header bar */}
      <div className="bg-accent rounded-t-sm px-3 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-accent-foreground fill-accent-foreground" />
          <span className="font-bold text-xs text-accent-foreground uppercase tracking-wide">
            {flashSale?.title || 'Flash Sale'}
          </span>
          <div className="flex items-center gap-0.5 ml-2">
            {[fmt(timeLeft.hours + timeLeft.days * 24), fmt(timeLeft.minutes), fmt(timeLeft.seconds)].map((v, i) => (
              <React.Fragment key={i}>
                {i > 0 && <span className="text-accent-foreground/80 text-xs font-bold mx-0.5">:</span>}
                <div className="bg-primary text-primary-foreground rounded-sm px-1.5 py-0.5 text-[11px] font-bold tabular-nums min-w-[24px] text-center">{v}</div>
              </React.Fragment>
            ))}
          </div>
        </div>
        <Link to="/deals" className="text-accent-foreground text-[11px] font-bold hover:underline flex items-center gap-0.5">
          SEE ALL <ChevronRight className="w-3 h-3" />
        </Link>
      </div>

      {/* Products scroll */}
      <div className="bg-card border border-t-0 border-border/40 rounded-b-sm p-2">
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
          {flashProducts.map((p) => (
            <div key={p.id} className="w-[140px] shrink-0">
              <MarketplaceProductCard product={p} compact />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FlashSaleBar;
