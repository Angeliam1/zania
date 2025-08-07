import { useEffect } from 'react';

interface WebVitalsMetrics {
  name: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
}

export const WebVitals = () => {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleWebVitals = (metric: WebVitalsMetrics) => {
      // Log metrics for debugging (remove in production)
      console.log('Web Vital:', metric);
      
      // Send to analytics service
      // analytics.track('web_vital', {
      //   metric: metric.name,
      //   value: metric.value,
      //   rating: metric.rating,
      //   page: window.location.pathname
      // });
    };

    // Measure Core Web Vitals (optional - only if web-vitals is available)
    const measureWebVitals = () => {
      try {
        // Basic performance observer for largest contentful paint
        if ('PerformanceObserver' in window) {
          const observer = new PerformanceObserver((list) => {
            const entries = list.getEntries();
            entries.forEach((entry) => {
              if (entry.entryType === 'largest-contentful-paint') {
                const lcp = entry.startTime;
                handleWebVitals({ 
                  name: 'LCP', 
                  value: lcp, 
                  rating: lcp < 2500 ? 'good' : lcp < 4000 ? 'needs-improvement' : 'poor' 
                });
              }
            });
          });
          observer.observe({ entryTypes: ['largest-contentful-paint'] });
        }
      } catch (error) {
        console.log('Performance Observer not available');
      }
    };

    // Basic performance metrics
    const measureBasicMetrics = () => {
      if ('performance' in window) {
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        
        // Time to Interactive (approximation)
        const tti = navigation.domContentLoadedEventEnd - navigation.fetchStart;
        handleWebVitals({ name: 'TTI', value: tti, rating: tti < 3800 ? 'good' : tti < 7300 ? 'needs-improvement' : 'poor' });
        
        // First Byte
        const ttfb = navigation.responseStart - navigation.requestStart;
        handleWebVitals({ name: 'TTFB', value: ttfb, rating: ttfb < 200 ? 'good' : ttfb < 500 ? 'needs-improvement' : 'poor' });
      }
    };

    // Measure Web Vitals
    measureWebVitals();
    measureBasicMetrics();
    
  }, []);

  return null;
};