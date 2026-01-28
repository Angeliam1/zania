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

  // Get flash sale products - prioritize products marked as flash sale
  const markedFlashProducts = products.filter(p => (p as any).is_flash_sale);
  
  // If no products are marked as flash sale, use products with discounts (old_price > price)
  const discountedProducts = products.filter(p => p.old_price && p.old_price > p.price);
  
  // Fallback to random high-stock products if neither exist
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
      <div className="bg-card mx-4 mt-4 rounded-xl p-4">
        <Skeleton className="h-8 w-48 mb-4" />
        <div className="flex gap-4 overflow-x-auto">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="w-36 h-56 flex-shrink-0 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  const formatTime = (num: number) => num.toString().padStart(2, '0');

  return (
    <div className="bg-gradient-to-br from-primary/5 to-orange-500/5 mx-3 md:mx-4 mt-4 rounded-2xl p-3 md:p-4 border border-primary/10">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 md:gap-3 flex-wrap">
          <div className="flex items-center gap-1.5">
            <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center animate-bounce-subtle">
              <Zap className="w-4 h-4 text-primary-foreground fill-primary-foreground" />
            </div>
            <span className="font-bold text-base md:text-lg text-foreground">
              {flashSale?.title || 'Flash Sale'}
            </span>
          </div>
          
          {/* Countdown Timer - Days : Hours : Minutes */}
          <div className="flex items-center gap-1">
            <div className="flex flex-col items-center px-2 py-1 bg-primary text-primary-foreground rounded-lg text-xs font-bold min-w-[36px]">
              <span className="text-sm">{formatTime(timeLeft.days)}</span>
              <span className="text-[8px] font-normal opacity-80">DAYS</span>
            </div>
            <span className="text-primary font-bold text-sm">:</span>
            <div className="flex flex-col items-center px-2 py-1 bg-primary text-primary-foreground rounded-lg text-xs font-bold min-w-[36px]">
              <span className="text-sm">{formatTime(timeLeft.hours)}</span>
              <span className="text-[8px] font-normal opacity-80">HRS</span>
            </div>
            <span className="text-primary font-bold text-sm">:</span>
            <div className="flex flex-col items-center px-2 py-1 bg-primary text-primary-foreground rounded-lg text-xs font-bold min-w-[36px]">
              <span className="text-sm">{formatTime(timeLeft.minutes)}</span>
              <span className="text-[8px] font-normal opacity-80">MIN</span>
            </div>
          </div>
        </div>

        <Link 
          to="/deals" 
          className="flex items-center text-primary text-xs md:text-sm font-semibold hover:underline whitespace-nowrap"
        >
          See All
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Products Scroll */}
      <div className="flex gap-2 md:gap-3 overflow-x-auto pb-2 scrollbar-hide -mx-1 px-1">
        {flashProducts.map((product) => (
          <div key={product.id} className="w-32 sm:w-36 flex-shrink-0">
            <KilimallProductCard product={product} compact />
          </div>
        ))}
      </div>
    </div>
  );
};

export default FlashSaleSection;
