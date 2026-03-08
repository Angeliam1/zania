import React, { Suspense, lazy, useEffect, useState, useRef, ReactNode } from 'react';

interface LazyLoadSectionProps {
  children: ReactNode;
  fallback?: ReactNode;
  rootMargin?: string;
}

/**
 * Defers rendering of a section until it's near the viewport.
 * Great for below-the-fold content on the homepage.
 */
export const LazyLoadSection = ({ children, fallback, rootMargin = '200px' }: LazyLoadSectionProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [rootMargin]);

  return (
    <div ref={ref}>
      {isVisible ? children : (fallback || <div className="min-h-[200px]" />)}
    </div>
  );
};

/**
 * Preloads critical images for above-the-fold content.
 */
export const preloadImage = (src: string) => {
  if (typeof window === 'undefined') return;
  const link = document.createElement('link');
  link.rel = 'preload';
  link.as = 'image';
  link.href = src;
  document.head.appendChild(link);
};

/**
 * Defers non-critical JS execution to idle periods.
 */
export const runWhenIdle = (callback: () => void) => {
  if ('requestIdleCallback' in window) {
    (window as any).requestIdleCallback(callback);
  } else {
    setTimeout(callback, 200);
  }
};
