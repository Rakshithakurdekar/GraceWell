import React from 'react';
import { useNavigate } from 'react-router-dom';

const Icon = ({ children, className = '' }) => (
  <span className={`inline-block ${className}`} aria-hidden>
    {children}
  </span>
);

function Home() {
  const navigate = useNavigate();
  const isLoggedIn = !!localStorage.getItem('user');

  return (
    <div className="bg-[#FAF6F0] min-h-screen font-sans">
      <div className="bg-[#F6EBE2] text-[#D48166] text-center py-2 text-xs font-semibold tracking-wider">
        ✨ GRACEWELL
      </div>

      <nav className="sticky top-0 z-50 px-4 md:px-8 py-4 bg-[#FAF6F0]">
        <div className="max-w-7xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 px-6 py-3">
          <div className="flex items-center justify-between gap-4">
            <div onClick={() => navigate('/')} className="flex items-center cursor-pointer">
              <h1 className="text-2xl font-bold">
                <span className="text-[#607261]">Grace</span>
                <span className="text-[#D48166]">Well™</span>
              </h1>
              <span className="ml-3 text-gray-400 text-xs">Senior Wellness Store</span>
            </div>

            <div className="hidden lg:flex items-center bg-[#FDFBF7] rounded-full px-6 py-2.5 space-x-8 border border-[#F2EFE9]">
              <button onClick={() => navigate('/')} className="text-[#607261] hover:text-[#D48166]">Home</button>
              <button onClick={() => navigate('/products')} className="text-[#607261] hover:text-[#D48166]">Wellness Tools</button>
            </div>

            <div className="flex items-center gap-5">
              <div className="flex items-center bg-white border border-gray-200 rounded-full px-4 py-2 w-full max-w-xs">
                <Icon className="mr-2">🔍</Icon>
                <input type="text" placeholder="Search for wellness products..." className="outline-none w-full text-xs text-gray-600 bg-transparent" />
              </div>

              <button onClick={() => navigate('/wishlist')} className="text-gray-700">♡</button>
              <button onClick={() => navigate('/cart')} className="text-gray-700">🛒</button>

              <button onClick={() => navigate(isLoggedIn ? '/profile' : '/login')} className="flex items-center gap-2 text-gray-700">
                <Icon>👤</Icon>
                <span className="text-sm">{isLoggedIn ? 'Profile' : 'Login'}</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <section className="py-24 px-8">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1 space-y-6">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-800 leading-tight">
              Helping elders live with <span className="text-[#607261]">ease, dignity, and independence.</span>
            </h1>
            <p className="text-xl text-gray-600">Discover our carefully curated collection of wellness products designed specifically for seniors.</p>
            <div className="flex gap-4">
              <button onClick={() => navigate(isLoggedIn ? '/products' : '/login')} className="bg-[#D48166] text-white px-8 py-4 rounded-xl">{isLoggedIn ? 'Start Shopping' : 'Sign In to Shop'}</button>
              <button onClick={() => navigate('/products')} className="bg-white border-2 border-[#607261] text-[#607261] px-8 py-4 rounded-xl">View Products</button>
            </div>
          </div>
          <div className="flex-1">
            <img src="/images/image-copy-5.png" alt="Hero" className="rounded-4xl shadow-2xl border-8 border-white" />
          </div>
        </div>
      </section>

      {!isLoggedIn && (
        <section className="py-20 bg-white px-6">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-4xl font-bold text-[#607261] mb-6">Ready to Get Started?</h2>
            <button onClick={() => navigate('/login')} className="bg-[#D48166] text-white px-12 py-4 rounded-xl">Sign In Now</button>
          </div>
        </section>
      )}

      <footer className="bg-[#607261] text-white py-12 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <p>© 2026 GraceWell™ Senior Wellness Store. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default Home;