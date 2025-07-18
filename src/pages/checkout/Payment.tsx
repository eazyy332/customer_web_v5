import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, CreditCard, ShieldCheck, Lock, AlertTriangle, Loader } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { createPaymentIntent } from '../../api/stripe-service';
import StripeCheckout from '../../components/stripe/StripeCheckout';
import { nanoid } from 'nanoid';
import { supabase } from '../../lib/supabase';
import { useServices } from '../../contexts/ServicesContext';

const PaymentPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { getServiceIdByIdentifier } = useServices();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [orderDetails, setOrderDetails] = useState<any>(null);
  const [orderNumber, setOrderNumber] = useState<string>('');
  const [processingOrder, setProcessingOrder] = useState(false);

  useEffect(() => {
    // Check if we have order details in location state
    if (!location.state || !location.state.orderDetails) {
      navigate('/cart');
      return;
    }

    const details = location.state.orderDetails;
    setOrderDetails(details);
    
    // Generate a unique order number
    const generatedOrderNumber = details.orderNumber || `EZY${nanoid(6).toUpperCase()}`;
    setOrderNumber(generatedOrderNumber);

    // Create a payment intent
    createPaymentIntent({
      amount: details.totalAmount,
      currency: 'eur',
      description: `Order ${generatedOrderNumber}`,
      metadata: {
        orderNumber: generatedOrderNumber,
        customerName: details.customerName || user?.user_metadata?.name || 'Guest',
        email: details.email || user?.email || 'guest@example.com'
      }
    })
    .then(response => {
      setClientSecret(response.clientSecret);
      setLoading(false);
    })
    .catch(err => {
      console.error('Error creating payment intent:', err);
      setError(err.message || 'Failed to initialize payment. Please try again.');
      setLoading(false);
    });
  }, [location.state, navigate, user]);

  const handlePaymentSuccess = async (paymentIntentId: string) => {
    try {
      setProcessingOrder(true);
      
      // Get coordinates for the address
      const { latitude, longitude } = await geocodeAddress(orderDetails.pickup_address);

      // Get service UUID from service identifier
      const serviceUuid = getServiceIdByIdentifier(orderDetails.service);
      if (!serviceUuid) {
        setError(`Service not found for identifier: ${orderDetails.service}`);
        setProcessingOrder(false);
        return;
      }

      // Create base order data object
      const orderData = {
        order_number: orderNumber,
        user_id: user?.id,
        customer_name: orderDetails.customerName || `${user?.user_metadata.first_name || ''} ${user?.user_metadata.last_name || ''}`.trim(),
        email: orderDetails.email || user?.email,
        phone: orderDetails.phone || user?.user_metadata.phone,
        shipping_address: orderDetails.pickup_address,
        shipping_method: orderDetails.shipping_method,
        pickup_date: orderDetails.pickup_date,
        delivery_date: orderDetails.delivery_date,
        special_instructions: orderDetails.special_instructions,
        subtotal: orderDetails.subtotal,
        tax: orderDetails.tax,
        shipping_fee: orderDetails.shippingFee,
        total_amount: orderDetails.totalAmount,
        status: orderDetails.hasCustomQuoteItems ? 'pending' : 'awaiting_pickup_customer',
        payment_status: 'paid',
        payment_method: 'credit_card',
        transaction_id: paymentIntentId,
        latitude,
        longitude,
        type: orderDetails.type || 'delivery',
        is_pickup_completed: false,
        is_facility_processing: false,
        is_dropoff_completed: false,
        order_type: orderDetails.hasCustomQuoteItems ? 'custom_quote' : 'standard',
        quote_status: orderDetails.hasCustomQuoteItems ? 'pending' : 'none',
        estimated_pickup_time: orderDetails.estimated_pickup_time,
        estimated_dropoff_time: orderDetails.estimated_dropoff_time,
        service_id: serviceUuid,
        service_name: orderDetails.service
      };

      const { data: insertedOrder, error: orderError } = await supabase
        .from("orders")
        .insert(orderData)
        .select('id, order_number')
        .single();

      if (orderError) throw orderError;

      // Process order items - ensure unit_price and subtotal are never null
      const orderItems = Object.values(orderDetails.items).map((item: any) => {
        // Validate item.id is a valid UUID
        if (!isValidUUID(item.id)) {
          console.warn(`Invalid item ID: ${item.id}, skipping`);
          return null;
        }

        // Get proper UUIDs for service and category
        const itemServiceId = item.serviceId ? getServiceIdByIdentifier(item.serviceId) : serviceUuid;
        
        // Validate category ID is a valid UUID
        if (!isValidUUID(item.categoryId)) {
          console.warn(`Invalid category ID: ${item.categoryId}, skipping`);
          return null;
        }
        
        // For custom quote items, set unit_price and subtotal to 0 to satisfy not-null constraint
        const isCustomQuote = item.is_custom_quote === true;
        const unitPrice = isCustomQuote ? 0 : (item.price || 0);
        const subtotalValue = isCustomQuote ? 0 : (item.calculated_price || (item.price * item.quantity) || 0);
        
        return {
          order_id: insertedOrder.id,
          product_id: item.id,
          product_name: item.name,
          quantity: item.quantity,
          unit_price: unitPrice,
          subtotal: subtotalValue,
          service_id: itemServiceId,
          category_id: item.categoryId,
          service_name: item.service_name,
          category_name: item.category_name,
          custom_input_value: item.custom_input_value,
          calculated_price: item.calculated_price,
          unit_label: item.unit_label
        };
      }).filter(Boolean); // Filter out null items

      if (orderItems.length === 0) {
        throw new Error('No valid items to add to order');
      }

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) throw itemsError;

      // Navigate to success page
      navigate('/checkout/success', {
        state: {
          orderNumber: insertedOrder.order_number,
          totalAmount: orderDetails.totalAmount,
          estimatedDelivery: orderDetails.delivery_date || orderDetails.pickup_date,
          paymentIntentId
        }
      });
    } catch (error) {
      console.error('Error processing order:', error);
      setError(error instanceof Error ? error.message : 'Failed to process order');
      setProcessingOrder(false);
    }
  };

  // Function to get coordinates from address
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

  // Function to check if a string is a valid UUID
  const isValidUUID = (id: string): boolean => {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    return uuidRegex.test(id);
  };

  const handleBack = () => {
    navigate(-1);
  };

  if (loading || processingOrder) {
    return (
      <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-gray-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600">{processingOrder ? 'Processing your order...' : 'Initializing payment...'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <button 
            onClick={handleBack}
            className="flex items-center text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back
          </button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg overflow-hidden"
        >
          <div className="bg-blue-600 text-white p-6">
            <h1 className="text-2xl font-bold">Complete Your Payment</h1>
            <p className="text-blue-100">Order #{orderNumber}</p>
          </div>

          <div className="p-6">
            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-start">
                <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 mr-3 flex-shrink-0" />
                <div>
                  <h3 className="font-medium text-red-800 mb-1">Payment Error</h3>
                  <p className="text-red-700 text-sm">{error}</p>
                </div>
              </div>
            )}

            <div className="mb-6">
              <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-100">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-medium">€{orderDetails?.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-100">
                <span className="text-gray-600">VAT (21%)</span>
                <span className="font-medium">€{orderDetails?.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-100">
                <span className="text-gray-600">Shipping</span>
                <span className="font-medium text-green-600">Free</span>
              </div>
              <div className="flex justify-between items-center pt-2">
                <span className="text-lg font-bold text-gray-900">Total</span>
                <span className="text-2xl font-bold text-blue-600">€{orderDetails?.totalAmount.toFixed(2)}</span>
              </div>
            </div>

            {clientSecret ? (
              <div className="mb-6">
                <StripeCheckout 
                  clientSecret={clientSecret}
                  amount={Math.round(orderDetails?.totalAmount * 100)}
                  onSuccess={handlePaymentSuccess}
                  onError={(err) => setError(err.message)}
                  customerEmail={user?.email}
                />
              </div>
            ) : (
              <div className="text-center py-8">
                <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
                <p className="text-gray-700 mb-4">Unable to initialize payment. Please try again.</p>
                <button 
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg"
                >
                  Retry
                </button>
              </div>
            )}

            <div className="mt-6 pt-6 border-t border-gray-100">
              <div className="flex items-center justify-center space-x-6 text-sm text-gray-500">
                <div className="flex items-center">
                  <Lock className="w-4 h-4 mr-1 text-gray-400" />
                  <span>Secure Payment</span>
                </div>
                <div className="flex items-center">
                  <ShieldCheck className="w-4 h-4 mr-1 text-gray-400" />
                  <span>Encrypted Data</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default PaymentPage;