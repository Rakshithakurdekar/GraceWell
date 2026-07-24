import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Checkout() {
  const [cart, setCart] = useState([]);
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const userData = localStorage.getItem('user');
    const cartData = localStorage.getItem('cart');

    if (!userData) {
      navigate('/login');
      return;
    }

    const parsedUser = JSON.parse(userData);
    setUser(parsedUser);
    setCart(JSON.parse(cartData || '[]'));

    // Pre-fill email and name if available
    setFormData((prev) => ({
      ...prev,
      email: parsedUser.email || '',
      firstName: parsedUser.firstName || '',
      lastName: parsedUser.lastName || '',
    }));
  }, [navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.1;
  const shipping = cart.length > 0 ? 9.99 : 0;
  const total = subtotal + tax + shipping;

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const requiredKeys = ['firstName', 'lastName', 'email', 'phone', 'address', 'city', 'state', 'zipCode'];
    const missingField = requiredKeys.find((key) => !formData[key]?.trim());
    if (missingField) {
      setError('Please complete all shipping fields before proceeding.');
      setLoading(false);
      return;
    }

    try {
      const orderData = {
        userId: user._id,
        items: cart,
        shippingAddress: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
        },
        totalAmount: total,
        paymentMethod: 'stripe',
      };

      localStorage.setItem('checkout_order', JSON.stringify(orderData));
      navigate('/payment');
    } catch (err) {
      setError('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gracewell-cream">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gracewell-cream-dark">
        <div className="max-w-6xl mx-auto px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="text-2xl font-bold text-gracewell-sage cursor-pointer" onClick={() => navigate('/')}>
              GraceWell™
            </div>
            <button
              onClick={() => navigate('/cart')}
              className="text-gracewell-sage hover:text-gracewell-terracotta transition-colors"
            >
              ← Back to Cart
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-8 py-12">
        <h1 className="text-4xl font-bold text-gracewell-sage mb-12">Secure Checkout</h1>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-8">
          {/* Checkout Form */}
          <div>
            <form onSubmit={handlePlaceOrder} className="space-y-6">
              {/* Shipping Information */}
              <div className="bg-white rounded-2xl p-6 shadow-md">
                <h2 className="text-xl font-bold text-gracewell-sage mb-4">Shipping Information</h2>

                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    name="firstName"
                    placeholder="First Name"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    required
                    className="px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:border-gracewell-sage"
                  />
                  <input
                    type="text"
                    name="lastName"
                    placeholder="Last Name"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    required
                    className="px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:border-gracewell-sage"
                  />
                </div>

                <input
                  type="email"
                  name="email"
                  placeholder="Email Address"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className="w-full mt-4 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:border-gracewell-sage"
                />

                <input
                  type="tel"
                  name="phone"
                  placeholder="Phone Number"
                  value={formData.phone}
                  onChange={handleInputChange}
                  required
                  className="w-full mt-4 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:border-gracewell-sage"
                />

                <input
                  type="text"
                  name="address"
                  placeholder="Street Address"
                  value={formData.address}
                  onChange={handleInputChange}
                  required
                  className="w-full mt-4 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:border-gracewell-sage"
                />

                <div className="grid grid-cols-2 gap-4 mt-4">
                  <input
                    type="text"
                    name="city"
                    placeholder="City"
                    value={formData.city}
                    onChange={handleInputChange}
                    required
                    className="px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:border-gracewell-sage"
                  />
                  <input
                    type="text"
                    name="state"
                    placeholder="State"
                    value={formData.state}
                    onChange={handleInputChange}
                    required
                    className="px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:border-gracewell-sage"
                  />
                </div>

                <input
                  type="text"
                  name="zipCode"
                  placeholder="ZIP Code"
                  value={formData.zipCode}
                  onChange={handleInputChange}
                  required
                  className="w-full mt-4 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:border-gracewell-sage"
                />
              </div>

              {/* Payment Information */}
              <div className="bg-white rounded-2xl p-6 shadow-md">
                <h2 className="text-xl font-bold text-gracewell-sage mb-4">Payment Note</h2>
                <p className="text-gray-600">You will complete your payment securely on the next screen. No card details are saved here.</p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gracewell-terracotta text-white py-4 rounded-xl font-semibold hover:bg-opacity-90 transition-all min-h-12 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Saving Shipping Info…' : `Proceed to Payment - $${total.toFixed(2)}`}
              </button>
            </form>
          </div>

          {/* Order Summary */}
          <div>
            <div className="bg-white rounded-2xl p-6 shadow-lg sticky top-24">
              <h2 className="text-2xl font-bold text-gracewell-sage mb-6">Order Summary</h2>

              <div className="space-y-4 mb-6 pb-6 border-b border-gracewell-cream max-h-96 overflow-y-auto">
                {cart.map((item) => (
                  <div key={item._id} className="flex justify-between">
                    <div>
                      <p className="font-semibold text-gray-800">{item.name}</p>
                      <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                    </div>
                    <p className="font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-semibold">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax (10%)</span>
                  <span className="font-semibold">${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-semibold">${shipping.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex justify-between pt-6 border-t border-gracewell-cream">
                <span className="text-xl font-bold text-gracewell-sage">Total</span>
                <span className="text-3xl font-bold text-gracewell-terracotta">${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Checkout;
