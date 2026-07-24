import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

function OrderConfirmation() {
  const navigate = useNavigate();
  const location = useLocation();
  const [orderId, setOrderId] = useState('');

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      navigate('/login');
      return;
    }

    if (location.state?.orderId) {
      setOrderId(location.state.orderId);
    }
  }, [navigate, location]);

  return (
    <div className="min-h-screen bg-gracewell-cream">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gracewell-cream-dark">
        <div className="max-w-6xl mx-auto px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="text-2xl font-bold text-gracewell-sage cursor-pointer" onClick={() => navigate('/')}>
              GraceWell™
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-2xl mx-auto px-8 py-12">
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          {/* Success Icon */}
          <div className="mb-8">
            <div className="inline-block bg-green-100 rounded-full p-4 mb-4">
              <p className="text-6xl">✓</p>
            </div>
          </div>

          {/* Success Message */}
          <h1 className="text-4xl font-bold text-gracewell-sage mb-4">Order Confirmed!</h1>
          <p className="text-xl text-gray-600 mb-8">
            Thank you for your purchase. Your order is being prepared for shipment.
          </p>

          {/* Order Details */}
          <div className="bg-gracewell-cream rounded-xl p-8 mb-8 text-left">
            <h2 className="text-xl font-bold text-gracewell-sage mb-6">Order Details</h2>

            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Order Number:</span>
                <span className="font-bold text-gracewell-terracotta">{orderId || 'Processing...'}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-600">Order Status:</span>
                <span className="font-bold text-green-600">✓ Confirmed</span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-600">Estimated Delivery:</span>
                <span className="font-bold text-gracewell-sage">5-7 Business Days</span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-600">Tracking Number:</span>
                <span className="font-bold">Coming Soon</span>
              </div>
            </div>
          </div>

          {/* What Happens Next */}
          <div className="bg-gracewell-cream rounded-xl p-8 mb-8 text-left">
            <h3 className="text-lg font-bold text-gracewell-sage mb-4">What Happens Next?</h3>

            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="shrink-0">
                  <div className="flex items-center justify-center h-8 w-8 rounded-full bg-gracewell-terracotta text-white font-bold">
                    1
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-gray-800">Order Confirmed</p>
                  <p className="text-sm text-gray-600">We've received your order and started processing it.</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="shrink-0">
                  <div className="flex items-center justify-center h-8 w-8 rounded-full bg-gracewell-sage text-white font-bold">
                    2
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-gray-800">Preparing to Ship</p>
                  <p className="text-sm text-gray-600">Our team is carefully preparing your items for shipment.</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="shrink-0">
                  <div className="flex items-center justify-center h-8 w-8 rounded-full bg-gray-300 text-gray-600 font-bold">
                    3
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-gray-800">On Its Way</p>
                  <p className="text-sm text-gray-600">Your order is on its way to your doorstep.</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="shrink-0">
                  <div className="flex items-center justify-center h-8 w-8 rounded-full bg-gray-300 text-gray-600 font-bold">
                    4
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-gray-800">Delivered</p>
                  <p className="text-sm text-gray-600">Your order has arrived and is ready to enjoy!</p>
                </div>
              </div>
            </div>
          </div>

          {/* Email Confirmation */}
          <p className="text-gray-600 mb-8">
            A confirmation email has been sent to your email address with all the details.
          </p>

          {/* Action Buttons */}
          <div className="space-y-4">
            <button
              onClick={() => navigate('/products')}
              className="w-full bg-gracewell-terracotta text-white py-4 rounded-xl font-semibold hover:bg-opacity-90 transition-all min-h-12"
            >
              Continue Shopping
            </button>
            <button
              onClick={() => navigate('/')}
              className="w-full border-2 border-gracewell-sage text-gracewell-sage py-3 rounded-xl font-semibold hover:bg-gracewell-sage hover:text-white transition-all"
            >
              Back to Home
            </button>
          </div>

          {/* Support */}
          <div className="mt-12 pt-8 border-t border-gracewell-cream">
            <p className="text-sm text-gray-600 mb-4">Need help with your order?</p>
            <p className="text-sm">
              <span className="text-gray-600">Email us at </span>
              <span className="text-gracewell-terracotta font-semibold">support@gracewell.com</span>
            </p>
            <p className="text-sm text-gray-600 mt-2">
              Call: 1-800-GRACEWELL (1-800-472-2393)
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default OrderConfirmation;
