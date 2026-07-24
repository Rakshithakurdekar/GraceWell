import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import CheckoutForm from './CheckoutForm';

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY || 'pk_test_your_key');

export default function Payment() {
  const [checkoutOrder, setCheckoutOrder] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const savedOrder = localStorage.getItem('checkout_order');
    if (!savedOrder) {
      navigate('/products');
      return;
    }

    try {
      setCheckoutOrder(JSON.parse(savedOrder));
    } catch (err) {
      console.error('Invalid checkout order data', err);
      navigate('/products');
    }
  }, [navigate]);

  const clearCart = () => {
    localStorage.removeItem('cart');
    localStorage.removeItem('checkout_order');
  };

  const handlePaid = () => {
    clearCart();
    navigate('/payment/success');
  };

  if (!checkoutOrder) {
    return (
      <div className="min-h-screen bg-gracewell-cream flex items-center justify-center px-6 py-12">
        <div className="text-center">
          <p className="text-gray-600">Preparing payment details…</p>
        </div>
      </div>
    );
  }

  const totalAmount = checkoutOrder.totalAmount || checkoutOrder.items?.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="min-h-screen bg-gracewell-cream px-6 py-12">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="bg-white rounded-3xl shadow-lg p-8">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gracewell-sage">Secure Payment</h1>
              <p className="text-gray-600 mt-2">Complete your order using a secure Stripe payment flow.</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Order total</p>
              <p className="text-3xl font-bold text-gracewell-terracotta">${Number(totalAmount).toFixed(2)}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-gracewell-cream p-4 bg-[#FAF6F0]">
              <p className="text-sm text-gray-700 font-semibold">Shipping to</p>
              <p className="text-gray-600">{checkoutOrder.shippingAddress?.firstName} {checkoutOrder.shippingAddress?.lastName}</p>
              <p className="text-gray-600">{checkoutOrder.shippingAddress?.address}</p>
              <p className="text-gray-600">{checkoutOrder.shippingAddress?.city}, {checkoutOrder.shippingAddress?.state} {checkoutOrder.shippingAddress?.zipCode}</p>
            </div>

            <Elements stripe={stripePromise}>
              <CheckoutForm cart={checkoutOrder.items} clearCart={clearCart} onSuccess={handlePaid} />
            </Elements>
          </div>
        </div>
      </div>
    </div>
  );
}
