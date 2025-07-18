import React, { useState, useEffect } from 'react';
import { 
  useStripe, 
  useElements, 
  PaymentElement,
  LinkAuthenticationElement
} from '@stripe/react-stripe-js';
import { motion } from 'framer-motion';
import { Loader, AlertTriangle, CheckCircle } from 'lucide-react';

interface CheckoutFormProps {
  clientSecret: string;
  amount: number;
  onSuccess?: (paymentIntentId: string) => void;
  onError?: (error: Error) => void;
  customerEmail?: string;
}

const CheckoutForm: React.FC<CheckoutFormProps> = ({ 
  clientSecret, 
  amount,
  onSuccess,
  onError,
  customerEmail
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState<boolean>(false);
  const [succeeded, setSucceeded] = useState<boolean>(false);
  const [disabled, setDisabled] = useState<boolean>(true);
  const [email, setEmail] = useState<string>(customerEmail || '');

  useEffect(() => {
    if (!stripe || !clientSecret) {
      return;
    }
  }, [stripe, clientSecret]);

  const handleChange = (event: any) => {
    // Listen for changes in the PaymentElement
    setDisabled(event.empty);
    setError(event.error ? event.error.message : '');
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    
    if (!stripe || !elements) {
      // Stripe.js has not loaded yet. Make sure to disable
      // form submission until Stripe.js has loaded.
      return;
    }

    setProcessing(true);

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/checkout/success`,
          payment_method_data: {
            billing_details: {
              email: email,
            },
          },
        },
        redirect: 'if_required'
      });

      if (error) {
        setError(`Payment failed: ${error.message}`);
        if (onError) onError(error);
      } else if (paymentIntent && paymentIntent.status === 'succeeded') {
        setError(null);
        setSucceeded(true);
        if (onSuccess) onSuccess(paymentIntent.id);
      } else if (paymentIntent) {
        // Handle other payment intent statuses
        if (paymentIntent.status === 'processing') {
          setError(null);
          setSucceeded(true);
          if (onSuccess) onSuccess(paymentIntent.id);
        } else {
          setError(`Payment status: ${paymentIntent.status}. Please try again.`);
        }
      }
    } catch (err) {
      console.error('Error processing payment:', err);
      setError('An unexpected error occurred. Please try again.');
      if (onError && err instanceof Error) onError(err);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start">
          <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 mr-3 flex-shrink-0" />
          <p className="text-red-700">{error}</p>
        </div>
      )}
      
      {succeeded && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start">
          <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 mr-3 flex-shrink-0" />
          <p className="text-green-700">Payment successful!</p>
        </div>
      )}
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <LinkAuthenticationElement 
            id="link-authentication-element"
            options={{
              defaultValues: {
                email: customerEmail || '',
              },
            }}
            onChange={(event) => {
              if (event.value.email) {
                setEmail(event.value.email);
              }
            }}
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Payment Method
          </label>
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <PaymentElement 
              id="payment-element" 
              onChange={handleChange}
              options={{
                layout: {
                  type: 'tabs',
                  defaultCollapsed: false,
                },
              }}
            />
          </div>
        </div>
      </div>
      
      <motion.button
        type="submit"
        disabled={processing || disabled || succeeded || !stripe || !elements}
        className={`w-full py-3 px-4 rounded-lg font-medium transition-all duration-300 flex items-center justify-center ${
          processing || disabled || succeeded || !stripe || !elements
            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
            : 'bg-blue-600 text-white shadow-lg hover:shadow-xl'
        }`}
        whileHover={!(processing || disabled || succeeded || !stripe || !elements) ? { scale: 1.02 } : {}}
        whileTap={!(processing || disabled || succeeded || !stripe || !elements) ? { scale: 0.98 } : {}}
      >
        {processing ? (
          <>
            <Loader className="w-5 h-5 mr-2 animate-spin" />
            Processing...
          </>
        ) : succeeded ? (
          'Payment Successful'
        ) : (
          `Pay €${(amount / 100).toFixed(2)}`
        )}
      </motion.button>
    </form>
  );
};

export default CheckoutForm;