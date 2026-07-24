import React, { useState, useEffect } from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

export default function CheckoutForm({ cart: propCart, clearCart, onSuccess }) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [cart, setCart] = useState(propCart || []);
  const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';

  useEffect(() => {
    if (!propCart) {
      try {
        const saved = JSON.parse(localStorage.getItem('checkout_order') || 'null');
        if (saved && Array.isArray(saved.items)) setCart(saved.items);
      } catch (e) {
        console.warn('Failed to parse checkout_order', e);
      }
    }
  }, [propCart]);

  const cartTotal = (cart || []).reduce((s, i) => s + (i.price || 0) * (i.quantity || 1), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // create payment intent on backend
      const token = localStorage.getItem('token');
      const resp = await fetch(`${apiUrl}/api/create-payment-intent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ amount: cartTotal })
      });

      if (!resp.ok) {
        const body = await resp.json().catch(() => ({}));
        throw new Error(body.message || 'Failed to create payment intent');
      }

      const { clientSecret } = await resp.json();

      const card = elements.getElement(CardElement);
      const result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: { card }
      });

      if (result.error) {
        setError(result.error.message);
        setLoading(false);
      } else if (result.paymentIntent && result.paymentIntent.status === 'succeeded') {
        // Inform backend to save order (pass order data)
        const orderData = {
          products: cart.map(i => ({ productId: i._id || i.id, quantity: i.quantity, price: i.price })),
          total: cartTotal
        };

        const confirmResp = await fetch(`${apiUrl}/api/confirm-payment`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...(localStorage.getItem('token') ? { Authorization: `Bearer ${localStorage.getItem('token')}` } : {}) },
          body: JSON.stringify({ paymentIntentId: result.paymentIntent.id, orderData })
        });

        if (!confirmResp.ok) {
          const body = await confirmResp.json().catch(() => ({}));
          throw new Error(body.message || 'Failed to confirm payment');
        }

        // Clear client-side cart storage
        try { localStorage.removeItem('cart'); localStorage.removeItem('checkout_order'); } catch (e) {}
        clearCart && clearCart();
        onSuccess && onSuccess(result.paymentIntent.id);
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Payment error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="border p-4 rounded">
        <CardElement options={{ hidePostalCode: true }} />
      </div>
      {error && <div className="text-red-600">{error}</div>}
      <button type="submit" disabled={!stripe || loading} className="bg-[#D48166] text-white px-6 py-2 rounded">
        {loading ? 'Processing…' : `Pay $${cartTotal.toFixed(2)}`}
      </button>
    </form>
  );
}
