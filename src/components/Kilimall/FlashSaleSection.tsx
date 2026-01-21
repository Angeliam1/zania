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

  // Get flash sale products (products with is_flash_sale = true, or first 8 products)
  const flashProducts = products
    .filter(p => (p as any).is_flash_sale || products.indexOf(p) < 8)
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
    <div className="bg-card mx-4 mt-4 rounded-xl p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary fill-primary" />
            <span className="font-bold text-lg text-foreground">
              {flashSale?.title || 'Flash Sale'}
            </span>
          </div>
          
          {/* Countdown Timer - Days : Hours : Minutes */}
          <div className="flex items-center gap-1">
            <div className="countdown-box flex flex-col items-center px-2 py-1 bg-primary text-primary-foreground rounded text-xs font-bold">
              <span>{formatTime(timeLeft.days)}</span>
              <span className="text-[8px] font-normal opacity-80">DAYS</span>
            </div>
            <span className="text-primary font-bold">:</span>
            <div className="countdown-box flex flex-col items-center px-2 py-1 bg-primary text-primary-foreground rounded text-xs font-bold">
              <span>{formatTime(timeLeft.hours)}</span>
              <span className="text-[8px] font-normal opacity-80">HRS</span>
            </div>
            <span className="text-primary font-bold">:</span>
            <div className="countdown-box flex flex-col items-center px-2 py-1 bg-primary text-primary-foreground rounded text-xs font-bold">
              <span>{formatTime(timeLeft.minutes)}</span>
              <span className="text-[8px] font-normal opacity-80">MIN</span>
            </div>
          </div>
        </div>

        <Link 
          to="/deals" 
          className="flex items-center text-primary text-sm font-medium hover:underline"
        >
          See All
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Products Scroll */}
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
        {flashProducts.map((product) => (
          <div key={product.id} className="w-36 flex-shrink-0">
            <KilimallProductCard product={product} compact />
          </div>
        ))}
      </div>
    </div>
  );
};

export default FlashSaleSection;
