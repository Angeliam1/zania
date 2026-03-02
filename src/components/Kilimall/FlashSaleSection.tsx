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
      const endTime = new Date(flashSale.end_time).getTime();
      const now = Date.now();
      const difference = endTime - now;

      if (difference <= 0) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0 };
      }

      return {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((difference % (1000 * 60)) / 1000),
      };
    };

    setTimeLeft(calculateTimeLeft());
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [flashSale?.end_time]);

  const markedFlashProducts = products.filter(p => (p as any).is_flash_sale);
  const discountedProducts = products.filter(p => p.old_price && p.old_price > p.price);
  const fallbackProducts = [...products]
    .sort((a, b) => b.stock_quantity - a.stock_quantity)
    .slice(0, 8);
  
  const flashProducts = (
    markedFlashProducts.length > 0 ? markedFlashProducts :
    discountedProducts.length > 0 ? discountedProducts :
    fallbackProducts
  )
    .slice(0, 8)
    .map(convertDatabaseProductToProduct);

  if (flashLoading || productsLoading) {
    return (
      <div className="mx-4 mt-4">
        <Skeleton className="h-8 w-48 mb-4" />
        <div className="flex gap-3 overflow-x-auto">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="w-36 h-56 flex-shrink-0 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  const formatTime = (num: number) => num.toString().padStart(2, '0');

  return (
    <div className="mx-3 md:mx-4 mt-4">
      <div className="bg-gradient-to-br from-primary via-primary to-destructive rounded-2xl p-4 shadow-lg shadow-primary/20">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-foreground/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                <Zap className="w-4.5 h-4.5 text-primary-foreground fill-primary-foreground" />
              </div>
              <span className="font-black text-lg text-primary-foreground tracking-tight">
                {flashSale?.title || 'Flash Sale'}
              </span>
            </div>
            
            {/* Countdown */}
            <div className="flex items-center gap-1">
              {[
                { value: timeLeft.days, label: 'D' },
                { value: timeLeft.hours, label: 'H' },
                { value: timeLeft.minutes, label: 'M' },
              ].map((unit, i) => (
                <React.Fragment key={unit.label}>
                  {i > 0 && <span className="text-primary-foreground/60 font-black text-sm">:</span>}
                  <div className="bg-primary-foreground/20 backdrop-blur-sm text-primary-foreground rounded-lg px-2.5 py-1.5 text-center min-w-[40px]">
                    <div className="text-sm font-black tabular-nums leading-none">{formatTime(unit.value)}</div>
                    <div className="text-[8px] font-semibold opacity-60 mt-0.5">{unit.label}</div>
                  </div>
                </React.Fragment>
              ))}
            </div>
          </div>

          <Link 
            to="/deals" 
            className="flex items-center text-primary-foreground/90 text-xs font-bold hover:text-primary-foreground whitespace-nowrap bg-primary-foreground/10 px-3 py-1.5 rounded-full transition-colors"
          >
            View All
            <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
          </Link>
        </div>

        {/* Products Scroll */}
        <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-hide -mx-1 px-1">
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
