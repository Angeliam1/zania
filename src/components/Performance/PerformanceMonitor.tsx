import { useEffect } from 'react';

interface PerformanceMetrics {
  loadTime: number;
  domContentLoaded: number;
  firstContentfulPaint?: number;
}

export const PerformanceMonitor = () => {
  useEffect(() => {
    const reportPerformance = () => {
      if (typeof window !== 'undefined' && 'performance' in window) {
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        
        const metrics: PerformanceMetrics = {
          loadTime: navigation.loadEventEnd - navigation.fetchStart,
          domContentLoaded: navigation.domContentLoadedEventEnd - navigation.fetchStart,
        };

        // Get paint metrics if available
        const paintEntries = performance.getEntriesByType('paint');
        const fcpEntry = paintEntries.find(entry => entry.name === 'first-contentful-paint');
        if (fcpEntry) {
          metrics.firstContentfulPaint = fcpEntry.startTime;
        }

        // Log metrics for debugging (remove in production)
        console.log('Performance Metrics:', metrics);

        // Send to analytics if needed
        // analytics.track('page_performance', metrics);
      }
    };

    // Report after page load
    if (document.readyState === 'complete') {
      setTimeout(reportPerformance, 100);
    } else {
      window.addEventListener('load', () => setTimeout(reportPerformance, 100));
    }
  }, []);

  return null;
};