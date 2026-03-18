import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Zap, ChevronRight } from 'lucide-react';
import { useFlashSales } from '@/hooks/useFlashSales';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import KilimallProductCard from './KilimallProductCard';
import { Skeleton } from '@/components/ui/skeleton';
import { convertDatabaseProductToProduct } from '@/utils/productUtils';

const FlashSaleSection = () => {
  const { flashSale, loading: flashLoading } = useFlashSales();
  const { products, loading: productsLoading } = useDatabaseProducts();
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    if (!flashSale?.end_time) return;
    const calculateTimeLeft = () => {
      const diff = new Date(flashSale.end_time).getTime() - Date.now();
      if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
      return {
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      };
    };
    setTimeLeft(calculateTimeLeft());
    const timer = setInterval(() => setTimeLeft(calculateTimeLeft()), 1000);
    return () => clearInterval(timer);
  }, [flashSale?.end_time]);

  const markedFlashProducts = products.filter(p => (p as any).is_flash_sale);
  const discountedProducts = products.filter(p => p.old_price && p.old_price > p.price);
  const fallbackProducts = [...products].sort((a, b) => b.stock_quantity - a.stock_quantity).slice(0, 8);
  const flashProducts = (
    markedFlashProducts.length > 0 ? markedFlashProducts :
    discountedProducts.length > 0 ? discountedProducts : fallbackProducts
  ).slice(0, 8).map(convertDatabaseProductToProduct);

  if (flashLoading || productsLoading) {
    return (
      <div className="px-3 md:px-4 lg:px-6 mt-4">
        <Skeleton className="h-10 w-full mb-3 rounded-lg" />
        <div className="flex gap-3 overflow-x-auto">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="w-36 h-56 flex-shrink-0 rounded-xl" />)}
        </div>
      </div>
    );
  }

  const fmt = (n: number) => n.toString().padStart(2, '0');

  return (
    <div className="px-3 md:px-4 lg:px-6 mt-4">
      {/* Flash Sale orange bar header */}
      <div className="bg-accent rounded-t-xl px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-accent-foreground fill-accent-foreground" />
            <span className="font-bold text-sm text-accent-foreground">
              {flashSale?.title || 'Flash Sale'}
            </span>
          </div>

          <div className="flex items-center gap-1">
            {[
              { value: fmt(timeLeft.hours + timeLeft.days * 24) },
              { value: fmt(timeLeft.minutes) },
              { value: fmt(timeLeft.seconds) },
            ].map((unit, i) => (
              <React.Fragment key={i}>
                {i > 0 && <span className="text-accent-foreground font-bold text-sm mx-0.5">:</span>}
                <div className="bg-primary text-primary-foreground rounded px-1.5 py-0.5 min-w-[28px] text-center">
                  <span className="text-xs font-bold tabular-nums">{unit.value}</span>
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>

        <Link to="/deals" className="flex items-center text-accent-foreground text-xs font-bold hover:underline">
          SHOP NOW <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
        </Link>
      </div>

      {/* Products */}
      <div className="bg-card border border-t-0 border-border/30 rounded-b-xl p-3">
        <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-hide">
          {flashProducts.map((product) => (
            <div key={product.id} className="w-36 sm:w-40 flex-shrink-0">
              <KilimallProductCard product={product} compact />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FlashSaleSection;
