import React from 'react';
import { StrictMode } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { AuthProvider } from './contexts/AuthContext';
import { LoadingProvider } from './contexts/LoadingContext';
import { ServicesProvider } from './contexts/ServicesContext';
import { CartProvider } from './components/cart/CartContext';
import { OrderProvider } from './context/OrderContext';
import ErrorBoundary from './components/ErrorBoundary';
import AppContent from './components/AppContent';
import GoogleAnalytics from './components/GoogleAnalytics';
import PerformanceOptimizer from './components/PerformanceOptimizer';
import PerformanceMonitor from './components/PerformanceMonitor';

function App() {
  return (
    <StrictMode>
      <ErrorBoundary>
        <HelmetProvider>
          <BrowserRouter>
            <PerformanceOptimizer>
              <LoadingProvider>
                <AuthProvider>
                  <ServicesProvider>
                    <CartProvider>
                      <OrderProvider>
                                              <GoogleAnalytics />
                      <PerformanceMonitor />
                      <AppContent />
                      </OrderProvider>
                    </CartProvider>
                  </ServicesProvider>
                </AuthProvider>
              </LoadingProvider>
            </PerformanceOptimizer>
          </BrowserRouter>
        </HelmetProvider>
      </ErrorBoundary>
    </StrictMode>
  );
}

export default App;