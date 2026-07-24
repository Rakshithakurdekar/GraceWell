import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Cart() {
  const [cart, setCart] = useState([]);
  const [subtotal, setSubtotal] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const savedCart = localStorage.getItem('cart') || '[]';
    setCart(JSON.parse(savedCart));
  }, []);

  useEffect(() => {
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    setSubtotal(total);
  }, [cart]);

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(productId);
      return;
    }

    const updatedCart = cart.map((item) =>
      item._id === productId ? { ...item, quantity: newQuantity } : item
    );
    setCart(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
  };

  const removeFromCart = (productId) => {
    const updatedCart = cart.filter((item) => item._id !== productId);
    setCart(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
  };

  const tax = subtotal * 0.1;
  const shipping = cart.length > 0 ? 9.99 : 0;
  const total = subtotal + tax + shipping;

  if (cart.length === 0) {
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
                onClick={() => navigate('/products')}
                className="text-gracewell-sage hover:text-gracewell-terracotta transition-colors"
              >
                ← Back to Shopping
              </button>
            </div>
          </div>
        </nav>

        <div className="flex items-center justify-center py-24">
          <div className="text-center">
            <p className="text-4xl mb-4">🛒</p>
            <h2 className="text-2xl font-bold text-gracewell-sage mb-4">Your Cart is Empty</h2>
            <p className="text-gray-600 mb-8">Start adding some wellness products to your cart!</p>
            <button
              onClick={() => navigate('/products')}
              className="bg-gracewell-terracotta text-white px-8 py-4 rounded-xl font-semibold hover:bg-opacity-90 transition-all"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gracewell-cream">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gracewell-cream-dark sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="text-2xl font-bold text-gracewell-sage cursor-pointer" onClick={() => navigate('/')}>
              GraceWell™
            </div>
            <button
              onClick={() => navigate('/products')}
              className="text-gracewell-sage hover:text-gracewell-terracotta transition-colors"
            >
              ← Back to Shopping
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-8 py-12">
        <h1 className="text-4xl font-bold text-gracewell-sage mb-12">Shopping Cart</h1>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="md:col-span-2 space-y-4">
            {cart.map((item) => (
              <div key={item._id} className="bg-white rounded-2xl p-6 flex gap-6 shadow-md hover:shadow-lg transition-shadow">
                {/* Product Image */}
                <div className="w-24 h-24 bg-gracewell-cream rounded-xl overflow-hidden shrink-0">
                  <img
                    src={item.image || 'https://via.placeholder.com/100x100?text=' + encodeURIComponent(item.name)}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Product Details */}
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gracewell-sage">{item.name}</h3>
                  <p className="text-gray-600 text-sm mb-2">{item.description}</p>
                  <p className="text-2xl font-bold text-gracewell-terracotta">${item.price?.toFixed(2)}</p>
                </div>

                {/* Quantity and Remove */}
                <div className="flex flex-col items-end justify-between">
                  <button
                    onClick={() => removeFromCart(item._id)}
                    className="text-red-500 hover:text-red-700 font-semibold text-sm"
                  >
                    Remove
                  </button>

                  <div className="flex items-center gap-3 bg-gracewell-cream rounded-lg px-3 py-2">
                    <button
                      onClick={() => updateQuantity(item._id, item.quantity - 1)}
                      className="text-gracewell-sage hover:text-gracewell-terracotta font-bold"
                    >
                      −
                    </button>
                    <span className="w-8 text-center font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item._id, item.quantity + 1)}
                      className="text-gracewell-sage hover:text-gracewell-terracotta font-bold"
                    >
                      +
                    </button>
                  </div>

                  <p className="font-bold text-gracewell-sage">
                    ${(item.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-lg sticky top-24">
              <h2 className="text-2xl font-bold text-gracewell-sage mb-6">Order Summary</h2>

              <div className="space-y-3 mb-6 pb-6 border-b border-gracewell-cream">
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

              <div className="flex justify-between mb-8">
                <span className="text-xl font-bold text-gracewell-sage">Total</span>
                <span className="text-3xl font-bold text-gracewell-terracotta">${total.toFixed(2)}</span>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="w-full bg-gracewell-terracotta text-white py-4 rounded-xl font-semibold hover:bg-opacity-90 transition-all min-h-12"
              >
                Proceed to Checkout
              </button>

              <button
                onClick={() => navigate('/products')}
                className="w-full mt-4 border-2 border-gracewell-sage text-gracewell-sage py-3 rounded-xl font-semibold hover:bg-gracewell-sage hover:text-white transition-all"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Cart;
