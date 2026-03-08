import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export const HeroSkeleton = () => (
  <div className="w-full aspect-[21/9] md:aspect-[3/1]">
    <Skeleton className="w-full h-full rounded-none" />
  </div>
);

export const ProductCardSkeleton = () => (
  <div className="rounded-2xl border border-border/30 overflow-hidden bg-card">
    <Skeleton className="aspect-square w-full" />
    <div className="p-3 space-y-2">
      <Skeleton className="h-3 w-3/4" />
      <Skeleton className="h-3 w-1/2" />
      <Skeleton className="h-5 w-1/3" />
    </div>
  </div>
);

export const CategoryCardSkeleton = () => (
  <div className="rounded-2xl overflow-hidden">
    <Skeleton className="aspect-square w-full" />
    <Skeleton className="h-4 w-2/3 mx-auto mt-2" />
  </div>
);

export const ProductGridSkeleton = ({ count = 8 }: { count?: number }) => (
  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 px-3 md:px-4">
    {Array.from({ length: count }).map((_, i) => (
      <ProductCardSkeleton key={i} />
    ))}
  </div>
);

export const SectionSkeleton = () => (
  <div className="px-4 py-6 space-y-4">
    <div className="flex items-center justify-between">
      <Skeleton className="h-6 w-40" />
      <Skeleton className="h-4 w-20" />
    </div>
    <div className="flex gap-3 overflow-hidden">
      {Array.from({ length: 5 }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  </div>
);

export const TrustBannerSkeleton = () => (
  <div className="flex gap-4 px-4 py-4 overflow-hidden">
    {Array.from({ length: 4 }).map((_, i) => (
      <Skeleton key={i} className="h-16 w-48 rounded-xl flex-shrink-0" />
    ))}
  </div>
);
