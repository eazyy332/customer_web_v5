import React from 'react';
import { Elements } from '@stripe/react-stripe-js';
import { Appearance, StripeElementsOptions } from '@stripe/stripe-js';
import { stripePromise } from '../../lib/stripe';
import CheckoutForm from './CheckoutForm';

interface StripeCheckoutProps {
  clientSecret: string;
  amount: number;
  onSuccess?: (paymentIntentId: string) => void;
  onError?: (error: Error) => void;
  customerEmail?: string;
}

const StripeCheckout: React.FC<StripeCheckoutProps> = ({ 
  clientSecret, 
  amount,
  onSuccess,
  onError,
  customerEmail
}) => {
  // Customize the appearance of the payment form
  const appearance: Appearance = {
    theme: 'flat',
    variables: {
      colorPrimary: '#2563eb',
      colorBackground: '#ffffff',
      colorText: '#1f2937',
      colorDanger: '#ef4444',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      spacingUnit: '4px',
      borderRadius: '8px',
    },
    rules: {
      '.Tab': {
        border: '1px solid #e5e7eb',
        boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
      },
      '.Tab:hover': {
        color: '#2563eb'
      },
      '.Tab--selected': {
        borderColor: '#2563eb',
        boxShadow: '0 0 0 1px #2563eb'
      },
      '.Input': {
        padding: '12px',
        borderRadius: '8px'
      }
    }
  };

  // Options for the Elements provider
  const options: StripeElementsOptions = {
    clientSecret,
    appearance,
    locale: 'en',
    loader: 'auto',
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <Elements stripe={stripePromise} options={options}>
        <CheckoutForm 
          clientSecret={clientSecret} 
          amount={amount}
          onSuccess={onSuccess}
          onError={onError}
          customerEmail={customerEmail}
        />
      </Elements>
    </div>
  );
};

export default StripeCheckout;