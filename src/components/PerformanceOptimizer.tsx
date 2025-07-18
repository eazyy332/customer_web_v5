import React, { useEffect } from 'react';

interface PerformanceOptimizerProps {
  children: React.ReactNode;
}

const PerformanceOptimizer: React.FC<PerformanceOptimizerProps> = ({ children }) => {
  useEffect(() => {
    // Preload critical resources
    const preloadCriticalResources = () => {
      // Preload critical fonts
      const fontLink = document.createElement('link');
      fontLink.rel = 'preload';
      fontLink.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap';
      fontLink.as = 'style';
      document.head.appendChild(fontLink);

      // Preload critical images
      const criticalImages = [
        '/aQMYeUbQ.jpeg', // Your hero image
      ];

      criticalImages.forEach(src => {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.href = src;
        link.as = 'image';
        document.head.appendChild(link);
      });
    };

    // Optimize scroll performance
    const optimizeScroll = () => {
      // Use passive event listeners for better scroll performance
      const style = document.createElement('style');
      style.textContent = `
        * {
          scroll-behavior: smooth;
        }
        
        /* Optimize animations for mobile */
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
        
        /* Optimize for mobile performance */
        @media (max-width: 768px) {
          .mobile-optimize {
            will-change: auto;
            transform: translateZ(0);
          }
        }
      `;
      document.head.appendChild(style);
    };

    // Optimize images
    const optimizeImages = () => {
      // Add loading="lazy" to images that are not in viewport
      const images = document.querySelectorAll('img:not([loading])');
      images.forEach(img => {
        if (!img.hasAttribute('loading')) {
          img.setAttribute('loading', 'lazy');
        }
        
        // Add decoding="async" for better performance
        if (!img.hasAttribute('decoding')) {
          img.setAttribute('decoding', 'async');
        }
      });
    };

    // Initialize optimizations
    preloadCriticalResources();
    optimizeScroll();
    
    // Optimize images after a short delay to ensure DOM is ready
    setTimeout(optimizeImages, 100);

    // Cleanup function
    return () => {
      // Remove any added styles or links if needed
    };
  }, []);

  return <>{children}</>;
};

export default PerformanceOptimizer; 