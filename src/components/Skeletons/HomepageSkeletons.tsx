import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export const HeroSkeleton = () => (
  <div className="w-full aspect-[21/9] md:aspect-[3/1]">
    <Skeleton className="w-full h-full rounded-none" />
  </div>
);

export const ProductCardSkeleton = () => (
  <div className="rounded-xl border border-border/30 overflow-hidden bg-card animate-fade-in">
    <div className="relative">
      <Skeleton className="aspect-square w-full" />
      <div className="absolute top-2 left-2">
        <Skeleton className="h-5 w-10 rounded-full" />
      </div>
    </div>
    <div className="p-3 space-y-2.5">
      <Skeleton className="h-3.5 w-4/5 rounded" />
      <Skeleton className="h-3 w-3/5 rounded" />
      <div className="flex items-center gap-1">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-3 w-3 rounded-full" />
        ))}
        <Skeleton className="h-3 w-8 rounded ml-1" />
      </div>
      <Skeleton className="h-5 w-1/3 rounded" />
      <Skeleton className="h-3 w-1/4 rounded" />
      <Skeleton className="h-8 w-full rounded-lg" />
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
        <div key={i} className="w-40 flex-shrink-0">
          <ProductCardSkeleton />
        </div>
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

export const SearchSkeleton = () => (
  <div className="space-y-2 p-3">
    {Array.from({ length: 4 }).map((_, i) => (
      <div key={i} className="flex items-center gap-3 p-2">
        <Skeleton className="w-10 h-10 rounded" />
        <div className="flex-1 space-y-1">
          <Skeleton className="h-3.5 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
        <Skeleton className="h-4 w-16" />
      </div>
    ))}
  </div>
);

export const DetailPageSkeleton = () => (
  <div className="container mx-auto px-4 py-6 max-w-6xl animate-fade-in">
    <Skeleton className="h-4 w-48 mb-6" />
    <div className="grid lg:grid-cols-2 gap-8">
      <div className="space-y-4">
        <Skeleton className="aspect-square w-full rounded-2xl" />
        <div className="flex gap-2">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="w-16 h-16 rounded-xl" />)}
        </div>
      </div>
      <div className="space-y-5">
        <Skeleton className="h-5 w-20 rounded-full" />
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-12 w-full rounded-xl" />
      </div>
    </div>
  </div>
);
