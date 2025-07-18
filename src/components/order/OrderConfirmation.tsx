import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { Package, Clock, MapPin, Send, ArrowLeft, ArrowRight, Info, CreditCard } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { nanoid } from 'nanoid';
import { useServices } from '../../contexts/ServicesContext';

interface OrderDetails {
  service: string;
  type: string;
  items: { [key: string]: OrderItem };
  pickup_date: string;
  delivery_date?: string;
  pickup_address: string;
  delivery_address?: string;
  pickup_option: string;
  delivery_option?: string;
  special_instructions?: string;
  estimated_pickup_time?: string;
  estimated_dropoff_time?: string;
}

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  is_custom_quote?: boolean;
  custom_input_value?: number;
  calculated_price?: number;
  unit_label?: string;
  serviceId?: string;
  categoryId?: string;
  service_name?: string;
  category_name?: string;
}

const OrderConfirmation: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { getServiceIdByIdentifier } = useServices();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const orderDetails = location.state as OrderDetails;

  // Check if orderDetails exists, redirect if not
  useEffect(() => {
    if (!orderDetails || !orderDetails.items) {
      navigate('/cart', { replace: true });
      return;
    }
  }, [orderDetails, navigate]);

  // Early return if orderDetails is missing
  if (!orderDetails || !orderDetails.items) {
    return null;
  }

  // Calculate totals
  const subtotal = Object.values(orderDetails?.items || {}).reduce(
    (sum, item) => {
      if (item.calculated_price) {
        return sum + item.calculated_price;
      }
      return sum + (item.price * item.quantity);
    },
    0
  );

  const tax = subtotal * 0.21; // 21% VAT
  const shippingFee = 0; // Free shipping
  const totalAmount = subtotal + tax + shippingFee;

  // Check if any items are custom quotes - properly check the is_custom_quote property
  const hasCustomQuoteItems = Object.values(orderDetails?.items || {}).some(item => item.is_custom_quote === true) || orderDetails?.type === 'quote';

  const geocodeAddress = async (address: string): Promise<{ latitude: string; longitude: string }> => {
    return new Promise((resolve, reject) => {
      // Check if Google Maps is available
      if (typeof google === 'undefined' || !google.maps || !google.maps.Geocoder) {
        console.warn('Google Maps API not available, using fallback coordinates');
        // Use fallback coordinates (Amsterdam city center)
        resolve({
          latitude: '52.3676',
          longitude: '4.9041'
        });
        return;
      }

      const geocoder = new google.maps.Geocoder();
      
      geocoder.geocode({ address }, (results, status) => {
        if (status === 'OK' && results && results[0]) {
          const location = results[0].geometry.location;
          resolve({
            latitude: location.lat().toString(),
            longitude: location.lng().toString()
          });
        } else {
          // Provide more specific error messages based on status
          let errorMessage = 'Geocoding failed';
          switch (status) {
            case 'ZERO_RESULTS':
              errorMessage = 'No results found for the provided address. Please check the address and try again.';
              break;
            case 'REQUEST_DENIED':
              errorMessage = 'Geocoding request was denied. Please contact support.';
              break;
            case 'OVER_QUERY_LIMIT':
              errorMessage = 'Geocoding quota exceeded. Please try again later.';
              break;
            case 'INVALID_REQUEST':
              errorMessage = 'Invalid geocoding request. Please check the address format.';
              break;
            case 'UNKNOWN_ERROR':
              errorMessage = 'Unknown geocoding error occurred. Please try again.';
              break;
            default:
              errorMessage = `Geocoding failed with status: ${status}`;
          }
          
          console.warn(`Geocoding failed for address "${address}" with status: ${status}. Using fallback coordinates.`);
          
          // Use fallback coordinates instead of rejecting
          resolve({
            latitude: '52.3676',
            longitude: '4.9041'
          });
        }
      });
    });
  };

  const handlePayment = async () => {
    // Navigate to payment page with order details
    navigate('/checkout/payment', {
      state: {
        orderDetails: {
          orderNumber: `EZY${nanoid(6).toUpperCase()}`,
          customerName: user?.user_metadata?.first_name 
            ? `${user.user_metadata.first_name} ${user.user_metadata.last_name || ''}`
            : 'Guest',
          email: user?.email || 'guest@example.com',
          phone: user?.user_metadata?.phone,
          subtotal,
          tax,
          shippingFee,
          totalAmount,
          estimatedDelivery: orderDetails.delivery_date || orderDetails.pickup_date,
          items: orderDetails.items,
          service: orderDetails.service,
          type: orderDetails.type,
          pickup_date: orderDetails.pickup_date,
          delivery_date: orderDetails.delivery_date,
          pickup_address: orderDetails.pickup_address,
          shipping_method: orderDetails.pickup_option,
          special_instructions: orderDetails.special_instructions,
          estimated_pickup_time: orderDetails.estimated_pickup_time,
          estimated_dropoff_time: orderDetails.estimated_dropoff_time,
          hasCustomQuoteItems
        }
      }
    });
  };



  // Helper function to check if a string is a valid UUID
  const isValidUUID = (id: string): boolean => {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    return uuidRegex.test(id);
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-gray-50 to-white">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="max-w-4xl mx-auto"
      >
        {/* Order Details */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Order Details</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Pickup Information Column */}
            <div className="bg-blue-50 rounded-xl p-4">
              <h3 className="text-lg font-semibold text-blue-800 mb-4 flex items-center">
                <ArrowLeft className="w-5 h-5 mr-2" />
                Pickup Information
              </h3>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Clock className="w-5 h-5 text-blue-600 mr-3" />
                    <span className="text-blue-800">Pickup Date</span>
                  </div>
                  <span className="font-medium text-blue-900 ml-4">
                    {orderDetails?.pickup_date ? new Date(orderDetails?.pickup_date).toLocaleString() : 'Not specified'}
                  </span>
                </div>

                <div className="flex items-start justify-between">
                  <div className="flex items-start">
                    <MapPin className="w-5 h-5 text-blue-600 mr-3 mt-0.5" />
                    <span className="text-blue-800">Pickup Address</span>
                  </div>
                  <span className="font-medium text-blue-900 ml-4 text-right">
                    {orderDetails?.pickup_address}
                  </span>
                </div>
              </div>
            </div>
          
            {/* Delivery Information Column */}
            <div className="bg-green-50 rounded-xl p-4">
              <h3 className="text-lg font-semibold text-green-800 mb-4 flex items-center">
                <ArrowRight className="w-5 h-5 mr-2" />
                Delivery Information
              </h3> 
              
              <div className="space-y-3">
                {orderDetails?.delivery_date && (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Clock className="w-5 h-5 text-green-600 mr-3" />
                      <span className="text-green-800">Delivery Date</span>
                    </div>
                    <span className="font-medium text-green-900 ml-4">
                      {orderDetails.delivery_date ? new Date(orderDetails.delivery_date).toLocaleString() : 'Not specified'}
                    </span>
                  </div>
                )}

                {orderDetails?.delivery_date && orderDetails?.delivery_address && (
                  <div className="flex items-start justify-between">
                    <div className="flex items-start">
                      <MapPin className="w-5 h-5 text-green-600 mr-3 mt-0.5" />
                      <span className="text-green-800">Delivery Address</span>
                    </div>
                    <span className="font-medium text-green-900 ml-4 text-right">
                      {orderDetails.delivery_address}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between"> 
                  <div className="flex items-center">
                    <Clock className="w-5 h-5 text-green-600 mr-3" />
                    <span className="text-green-800">Total Items</span>
                  </div>
                  <span className="font-medium text-green-900">
                    {Object.values(orderDetails?.items || {}).reduce((sum, item) => sum + item.quantity, 0)} items 
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Price Breakdown */}
          <div className="mt-6 pt-6 border-t border-gray-100">
            <div className="space-y-2">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>€{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>VAT (21%)</span>
                <span>€{tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span> 
                <span className="text-green-600 font-medium">Free</span>
              </div>
              <div className="border-t border-gray-200 pt-3 mt-3">
                <div className="flex justify-between items-center font-medium">
                  <span className="text-gray-800">Updated Total</span>
                  <span className="text-lg text-gray-900">€{(subtotal * 1.21).toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Custom Quote Notice */}
        {hasCustomQuoteItems && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-8">
            <div className="flex items-start">
              <Info className="w-5 h-5 text-amber-600 mt-0.5 mr-3 flex-shrink-0" />
              <div>
                <h3 className="font-medium text-amber-800 mb-1">Custom Quote Required</h3>
                <p className="text-amber-700 text-sm">
                  Your order contains items that require a custom quote. After placing your order, our team will review it and provide a price quote for your approval before processing.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-8">
            <div className="flex items-start">
              <Info className="w-5 h-5 text-red-600 mt-0.5 mr-3 flex-shrink-0" />
              <div>
                <h3 className="font-medium text-red-800 mb-1">Error</h3>
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <motion.button
            onClick={() => window.print()}
            className="w-full sm:w-auto flex items-center justify-center px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors duration-200"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Package className="w-5 h-5 mr-2" />
            Print Receipt
          </motion.button>

          <motion.button
            onClick={handlePayment}
            disabled={loading}
            className="w-full sm:w-auto flex items-center justify-center px-6 py-3 bg-blue-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed"
            whileHover={{ scale: loading ? 1 : 1.05 }}
            whileTap={{ scale: loading ? 1 : 0.95 }}
          >
            {loading ? (
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2" />
                Processing...
              </div>
            ) : (
              <>
                <CreditCard className="w-5 h-5 mr-2" />
                Proceed to Payment
              </>
            )}
          </motion.button>


        </div>
      </motion.div>
    </div>
  );
};

export default OrderConfirmation;