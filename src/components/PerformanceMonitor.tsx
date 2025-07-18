import React, { useEffect } from 'react';

interface PerformanceMonitorProps {
  onMetrics?: (metrics: PerformanceMetrics) => void;
}

interface PerformanceMetrics {
  fcp: number;
  lcp: number;
  fid: number;
  cls: number;
  ttfb: number;
  domLoad: number;
  windowLoad: number;
}

const PerformanceMonitor: React.FC<PerformanceMonitorProps> = ({ onMetrics }) => {
  useEffect(() => {
    const measurePerformance = () => {
      // Wait for performance metrics to be available
      if ('PerformanceObserver' in window) {
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry) => {
            if (entry.entryType === 'largest-contentful-paint') {
              console.log('LCP:', entry.startTime);
            }
          });
        });

        observer.observe({ entryTypes: ['largest-contentful-paint', 'first-input', 'layout-shift'] });
      }

      // Measure Core Web Vitals
      const measureCoreWebVitals = () => {
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        const paint = performance.getEntriesByType('paint');
        
        const metrics: PerformanceMetrics = {
          fcp: 0,
          lcp: 0,
          fid: 0,
          cls: 0,
          ttfb: navigation?.responseStart - navigation?.requestStart || 0,
          domLoad: navigation?.domContentLoadedEventEnd - navigation?.domContentLoadedEventStart || 0,
          windowLoad: navigation?.loadEventEnd - navigation?.loadEventStart || 0,
        };

        // First Contentful Paint
        const fcpEntry = paint.find(entry => entry.name === 'first-contentful-paint');
        if (fcpEntry) {
          metrics.fcp = fcpEntry.startTime;
        }

        // Largest Contentful Paint
        const lcpEntries = performance.getEntriesByType('largest-contentful-paint');
        if (lcpEntries.length > 0) {
          const lastLcpEntry = lcpEntries[lcpEntries.length - 1];
          metrics.lcp = lastLcpEntry.startTime;
        }

        // First Input Delay
        const fidEntries = performance.getEntriesByType('first-input');
        if (fidEntries.length > 0) {
          const fidEntry = fidEntries[0] as any;
          metrics.fid = fidEntry.processingStart - fidEntry.startTime;
        }

        // Cumulative Layout Shift
        const clsEntries = performance.getEntriesByType('layout-shift');
        let cls = 0;
        clsEntries.forEach((entry: any) => {
          if (!entry.hadRecentInput) {
            cls += entry.value;
          }
        });
        metrics.cls = cls;

        // Log metrics
        console.log('Performance Metrics:', metrics);
        
        // Send to analytics if provided
        if (onMetrics) {
          onMetrics(metrics);
        }

        // Report to Google Analytics if available
        if (typeof (window as any).gtag !== 'undefined') {
          (window as any).gtag('event', 'performance_metrics', {
            event_category: 'Performance',
            event_label: 'Core Web Vitals',
            value: Math.round(metrics.lcp),
            custom_map: {
              fcp: metrics.fcp,
              lcp: metrics.lcp,
              fid: metrics.fid,
              cls: metrics.cls,
              ttfb: metrics.ttfb,
            }
          });
        }
      };

      // Measure after a delay to ensure all metrics are available
      setTimeout(measureCoreWebVitals, 1000);
    };

    // Start measuring when the page loads
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', measurePerformance);
    } else {
      measurePerformance();
    }

            // Measure again after window load
        window.addEventListener('load', () => {
          setTimeout(() => {
            const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
            console.log('Page Load Time:', navigation?.loadEventEnd - (navigation as any)?.navigationStart);
          }, 1000);
        });

    // Monitor for performance issues
    const monitorPerformance = () => {
      // Check for long tasks
      if ('PerformanceObserver' in window) {
        const longTaskObserver = new PerformanceObserver((list) => {
          list.getEntries().forEach((entry: any) => {
            if (entry.duration > 50) {
              console.warn('Long task detected:', entry.duration, 'ms');
            }
          });
        });

        longTaskObserver.observe({ entryTypes: ['longtask'] });
      }
    };

    monitorPerformance();
  }, [onMetrics]);

  return null; // This component doesn't render anything
};

export default PerformanceMonitor; 