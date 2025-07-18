import { loadStripe } from '@stripe/stripe-js';

// Load the Stripe publishable key from environment variables
const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;

// Make sure the key exists
if (!stripePublishableKey) {
  console.error('Stripe publishable key is missing. Please check your environment variables.');
}

// Initialize Stripe
export const stripePromise = loadStripe(stripePublishableKey);

// Helper function to format price in cents to dollars
export const formatPrice = (price: number): string => {
  return (price / 100).toFixed(2);
};

// Helper function to format dollars to cents for Stripe
export const toCents = (amount: number): number => {
  return Math.round(amount * 100);
};