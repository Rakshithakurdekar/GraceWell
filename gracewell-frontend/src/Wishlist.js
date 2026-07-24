import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Wishlist() {
  const [wishlist, setWishlist] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const savedWishlist = localStorage.getItem('wishlist') || '[]';
    setWishlist(JSON.parse(savedWishlist));
  }, []);

  const removeFromWishlist = (productId) => {
    const updatedWishlist = wishlist.filter((item) => item._id !== productId);
    setWishlist(updatedWishlist);
    localStorage.setItem('wishlist', JSON.stringify(updatedWishlist));
  };

  const addToCart = (product) => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existingItem = cart.find((item) => item._id === product._id);

    let updatedCart;
    if (existingItem) {
      updatedCart = cart.map((item) =>
        item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item
      );
    } else {
      updatedCart = [...cart, { ...product, quantity: 1 }];
    }

    localStorage.setItem('cart', JSON.stringify(updatedCart));
    alert('Added to cart!');
  };

  if (wishlist.length === 0) {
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
            <p className="text-4xl mb-4">♥</p>
            <h2 className="text-2xl font-bold text-gracewell-sage mb-4">Your Wishlist is Empty</h2>
            <p className="text-gray-600 mb-8">Save your favorite items for later!</p>
            <button
              onClick={() => navigate('/products')}
              className="bg-gracewell-terracotta text-white px-8 py-4 rounded-xl font-semibold hover:bg-opacity-90 transition-all"
            >
              Browse Products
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
        <h1 className="text-4xl font-bold text-gracewell-sage mb-12">My Favorites ♥</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {wishlist.map((product) => (
            <div
              key={product._id}
              className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow"
            >
              {/* Product Image */}
              <div className="h-48 bg-gracewell-cream relative">
                <img
                  src={product.image || 'https://via.placeholder.com/300x200?text=' + encodeURIComponent(product.name)}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Product Info */}
              <div className="p-6">
                <h2 className="text-xl font-bold text-gracewell-sage mb-2">{product.name}</h2>
                <p className="text-gray-600 text-sm mb-4">{product.description}</p>

                {/* Price */}
                <div className="mb-4">
                  <span className="text-3xl font-bold text-gracewell-terracotta">
                    ${product.price?.toFixed(2) || '0.00'}
                  </span>
                </div>

                {/* Buttons */}
                <div className="space-y-3">
                  <button
                    onClick={() => addToCart(product)}
                    className="w-full bg-gracewell-sage text-white py-3 rounded-xl font-semibold hover:bg-opacity-90 transition-all min-h-12"
                  >
                    🛒 Add to Cart
                  </button>
                  <button
                    onClick={() => removeFromWishlist(product._id)}
                    className="w-full bg-red-100 text-red-600 py-2 rounded-xl font-semibold hover:bg-red-200 transition-all"
                  >
                    Remove from Wishlist
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default Wishlist;
