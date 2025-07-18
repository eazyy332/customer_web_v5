import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, ArrowRight } from 'lucide-react';

const OrderComplete: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as {
    orderNumber?: string;
    totalAmount?: number;
    estimatedDelivery?: string;
  };

  useEffect(() => {
    // Fire Google Ads conversion event on page load
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'conversion', {
        'send_to': 'AW-17321271919/1jQlCLOz2e4aEO_EtsNA',
        'transaction_id': state?.orderNumber || ''
      });
    }
  }, [state?.orderNumber]);

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-6">
            <CheckCircle2 className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Order Complete!
          </h1>
          <p className="text-lg text-gray-600">
            Thank you for your order. Your payment was successful and your laundry is in good hands!
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Order Summary</h2>
          <div className="space-y-4">
            {state?.orderNumber && (
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <span className="text-gray-600">Order Number</span>
                <span className="font-medium text-gray-900">{state.orderNumber}</span>
              </div>
            )}
            {state?.totalAmount !== undefined && (
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <span className="text-gray-600">Total Amount</span>
                <span className="font-medium text-gray-900">€{state.totalAmount?.toFixed(2)}</span>
              </div>
            )}
            {state?.estimatedDelivery && (
              <div className="flex items-center justify-between py-3">
                <span className="text-gray-600">Estimated Delivery</span>
                <span className="font-medium text-gray-900">
                  {typeof state.estimatedDelivery === 'string'
                    ? new Date(state.estimatedDelivery).toLocaleString()
                    : state.estimatedDelivery}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={() => navigate('/account/orders')}
            className="w-full sm:w-auto flex items-center justify-center px-6 py-3 bg-blue-600 text-white rounded-xl shadow-lg hover:bg-blue-700 transition-all duration-200"
          >
            View My Orders <ArrowRight className="w-5 h-5 ml-2" />
          </button>
          <button
            onClick={() => navigate('/')}
            className="w-full sm:w-auto flex items-center justify-center px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-all duration-200"
          >
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderComplete; 