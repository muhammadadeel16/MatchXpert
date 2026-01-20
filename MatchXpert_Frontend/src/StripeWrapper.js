import React from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';

const stripePromise = loadStripe('pk_test_51QUFVZRuBwp8XuISMwPLegpEduEbprAEeTaGwmXNC5MlcWUIQmnhxJ3HUhkCrvI3A7nzsD49n46ARs52mtYA72em00rOmkApJw'); // Replace with your Stripe Publishable Key

const StripeWrapper = ({ children }) => {
  return <Elements stripe={stripePromise}>{children}</Elements>;
};

export default StripeWrapper;
