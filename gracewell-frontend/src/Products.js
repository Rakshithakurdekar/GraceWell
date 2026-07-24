import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Products() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Check if user is logged in
  useEffect(() => {
    const user = localStorage.getItem('user');
    if (!user) {
      navigate('/login');
      return;
    }
    fetchProducts();
    loadCartAndWishlist();
  }, [navigate]);

  const fetchProducts = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/products');
      setProducts(response.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load products');
      setLoading(false);
    }
  };

  const loadCartAndWishlist = () => {
    const savedCart = localStorage.getItem('cart') || '[]';
    const savedWishlist = localStorage.getItem('wishlist') || '[]';
    setCart(JSON.parse(savedCart));
    setWishlist(JSON.parse(savedWishlist));
  };

  const addToCart = (product) => {
    const existingItem = cart.find((item) => item._id === product._id);

    let updatedCart;
    if (existingItem) {
      updatedCart = cart.map((item) =>
        item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item
      );
    } else {
      updatedCart = [...cart, { ...product, quantity: 1 }];
    }

    setCart(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
  };

  const toggleWishlist = (product) => {
    let updatedWishlist;
    if (wishlist.find((item) => item._id === product._id)) {
      updatedWishlist = wishlist.filter((item) => item._id !== product._id);
    } else {
      updatedWishlist = [...wishlist, product];
    }

    setWishlist(updatedWishlist);
    localStorage.setItem('wishlist', JSON.stringify(updatedWishlist));
  };

  const isInWishlist = (productId) => wishlist.some((item) => item._id === productId);

  if (loading) {
    return (
      <div className="min-h-screen bg-gracewell-cream flex items-center justify-center">
        <p className="text-gray-600">Loading products...</p>
      </div>
    );
  }

  return (
    <div className="bg-gracewell-cream min-h-screen">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gracewell-cream-dark sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="text-2xl font-bold text-gracewell-sage cursor-pointer" onClick={() => navigate('/')}>
              GraceWell™
            </div>
            <div className="space-x-6">
              <a href="#products" className="text-gracewell-sage hover:text-gracewell-terracotta transition-colors">Products</a>
              <button
                onClick={() => navigate('/wishlist')}
                className="text-gracewell-sage hover:text-gracewell-terracotta transition-colors"
              >
                ♥ Wishlist ({wishlist.length})
              </button>
              <button
                onClick={() => navigate('/cart')}
                className="bg-gracewell-terracotta text-white px-6 py-2 rounded-xl hover:bg-opacity-90 transition-all"
              >
                🛒 Cart ({cart.length})
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-8 py-12">
        <h1 className="text-4xl font-bold text-gracewell-sage mb-2">Our Wellness Products</h1>
        <p className="text-gray-600 mb-12">Carefully curated items to enhance your daily life and independence</p>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
          {products.map((product) => (
            <div
              key={product._id}
              className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow max-w-md mx-auto"
            >
              {/* Product Image */}
              <div className="h-48 bg-gracewell-cream relative group">
                <img
                  src={product.image || 'https://via.placeholder.com/300x200?text=' + encodeURIComponent(product.name)}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
                <button
                  onClick={() => toggleWishlist(product)}
                  className={`absolute top-4 right-4 text-2xl transition-all ${
                    isInWishlist(product._id) ? 'text-gracewell-terracotta' : 'text-gray-400'
                  }`}
                >
                  ♥
                </button>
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

                {/* Rating */}
                {product.rating && (
                  <div className="mb-4">
                    <span className="text-yellow-500">★★★★★</span>
                    <span className="text-gray-600 text-sm ml-2">({product.rating.count || 0} reviews)</span>
                  </div>
                )}

                {/* Add to Cart Button */}
                <button
                  onClick={() => addToCart(product)}
                  className="w-full bg-gracewell-sage text-white py-3 rounded-xl font-semibold hover:bg-opacity-90 transition-all min-h-12 flex items-center justify-center gap-2"
                >
                  🛒 Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>

        {products.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">No products available at the moment.</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default Products;
