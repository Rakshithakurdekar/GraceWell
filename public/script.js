// GraceWell E-commerce Interactive Features

const API_BASE = 'http://127.0.0.1:5000';

document.addEventListener('DOMContentLoaded', function () {
    checkAuthStatus();
    setupProfileDropdown();

    // Mobile Navigation Toggle
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const nav = document.querySelector('nav');
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', function () {
            nav.classList.toggle('nav-open');
            mobileMenuBtn.classList.toggle('active');
        });
    }

    // Search Functionality
    const searchInput = document.querySelector('.nav-right input');
    if (searchInput) {
        searchInput.addEventListener('input', function (e) {
            const searchTerm = e.target.value.toLowerCase();
            if (searchTerm.length > 0) {
                performSearch(searchTerm);
            } else {
                loadProducts();
            }
        });
        const searchBtn = searchInput.nextElementSibling;
        if (searchBtn) {
            searchBtn.addEventListener('click', function () {
                const searchTerm = searchInput.value.toLowerCase();
                if (searchTerm.length > 0) performSearch(searchTerm);
            });
        }
    }

    async function performSearch(searchTerm) {
        try {
            const productsContainer = document.querySelector('.products-grid');
            if (productsContainer) {
                productsContainer.innerHTML = '<div class="loading">Searching...</div>';
            }
            const response = await fetch(`${API_BASE}/api/v1/products/search?q=${encodeURIComponent(searchTerm)}`);
            if (response.ok) {
                const result = await response.json();
                displaySearchResults(result.data || [], searchTerm);
            } else {
                const all = await getAllProducts();
                const filtered = all.filter(p =>
                    p.name.toLowerCase().includes(searchTerm) ||
                    p.description?.toLowerCase().includes(searchTerm) ||
                    p.category?.toLowerCase().includes(searchTerm)
                );
                displaySearchResults(filtered, searchTerm);
            }
        } catch (error) {
            console.error('Search error:', error);
            const all = await getAllProducts();
            const filtered = all.filter(p =>
                p.name.toLowerCase().includes(searchTerm) ||
                p.description?.toLowerCase().includes(searchTerm) ||
                p.category?.toLowerCase().includes(searchTerm)
            );
            displaySearchResults(filtered, searchTerm);
        }
    }

    function displaySearchResults(products, searchTerm) {
        const productsContainer = document.querySelector('.products-grid');
        const productsSection = document.querySelector('#products-list');

        // Remove any existing search header
        const existingHeader = document.querySelector('.search-results-header');
        if (existingHeader) existingHeader.remove();

        if (productsContainer) {
            if (products.length === 0) {
                productsContainer.innerHTML = `
                    <div class="no-results">
                        <h3>No products found for "${searchTerm}"</h3>
                        <p>Try different keywords or browse our categories</p>
                        <button class="btn-primary" onclick="loadProducts()">Show All Products</button>
                    </div>`;
            } else {
                const searchHeader = document.createElement('div');
                searchHeader.className = 'search-results-header';
                searchHeader.innerHTML = `
                    <h3>Search Results for "${searchTerm}"</h3>
                    <p>Found ${products.length} product(s)</p>
                    <button class="btn-secondary" onclick="loadProducts()">Clear Search</button>`;
                productsContainer.parentNode.insertBefore(searchHeader, productsContainer);
                productsContainer.innerHTML = products.map(createProductCard).join('');
                setTimeout(() => {
                    document.querySelectorAll('.product-card').forEach(card => card.classList.add('animate-in'));
                }, 100);
            }
        }
        if (productsSection) productsSection.scrollIntoView({ behavior: 'smooth' });
    }

    async function getAllProducts() {
        try {
            const response = await fetch(`${API_BASE}/api/v1/products`);
            if (response.ok) {
                const result = await response.json();
                return result.data || [];
            }
        } catch (error) {
            console.error('Error fetching products:', error);
        }
        return [];
    }

    // Shopping Cart
    let cart = JSON.parse(localStorage.getItem('gracewell-cart')) || [];
    const cartCount = document.querySelector('.cart-count');

    function updateCartCount() {
        if (cartCount) {
            cartCount.textContent = cart.length;
            cartCount.style.display = cart.length > 0 ? 'block' : 'none';
        }
    }

    function addToCart(product) {
        // Check if already in cart
        const exists = cart.find(item => item.id === product.id);
        if (exists) {
            exists.quantity = (exists.quantity || 1) + 1;
        } else {
            cart.push({ ...product, quantity: 1 });
        }
        localStorage.setItem('gracewell-cart', JSON.stringify(cart));
        updateCartCount();
        showNotification('Product added to cart! 🛒');
    }

    function showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;

        if (type === 'success') notification.style.background = '#4CAF50';
        else if (type === 'error') notification.style.background = '#f44336';
        else notification.style.background = '#7c3aed';

        document.body.appendChild(notification);
        setTimeout(() => notification.classList.add('show'), 100);
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (document.body.contains(notification)) document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    // Wishlist
    let wishlist = JSON.parse(localStorage.getItem('gracewell-wishlist')) || [];

    function toggleWishlist(productId) {
        const index = wishlist.indexOf(productId);
        if (index > -1) {
            wishlist.splice(index, 1);
            showNotification('Removed from wishlist');
        } else {
            wishlist.push(productId);
            showNotification('Added to wishlist ❤️');
        }
        localStorage.setItem('gracewell-wishlist', JSON.stringify(wishlist));
    }

    // Smooth Scrolling
    document.querySelectorAll('nav a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });

    // Product Card
    function createProductCard(product) {
        const productId = String(product._id || product.id || '').replace(/"/g, '&quot;');
        const productName = String(product.name || '').replace(/"/g, '&quot;');
        const productCategory = String(product.category || '').replace(/"/g, '&quot;');
        const productImage = String(product.image || 'https://via.placeholder.com/300x300?text=Product').replace(/"/g, '&quot;');
        const productPrice = parseFloat(product.price || 0).toFixed(2);
        const originalPrice = product.originalPrice ? parseFloat(product.originalPrice).toFixed(2) : null;
        const isWishlisted = wishlist.includes(productId);

        const productData = JSON.stringify({
            id: productId,
            name: productName,
            price: productPrice,
            image: productImage,
            category: productCategory
        }).replace(/"/g, '&quot;');

        return `
            <div class="product-card" data-product-id="${productId}">
                <div class="product-image">
                    <img src="${productImage}" alt="${productName}" loading="lazy" onerror="this.src='https://via.placeholder.com/300x300?text=GraceWell'">
                    <div class="product-overlay">
                        <button class="wishlist-btn" onclick="event.stopPropagation(); toggleWishlist('${productId}')">
                            ${isWishlisted ? '❤️' : '🤍'}
                        </button>
                        <button class="quick-view-btn" onclick="event.stopPropagation(); quickView('${productId}')">
                            👁️ Quick View
                        </button>
                    </div>
                </div>
                <div class="product-info">
                    <h3>${productName}</h3>
                    ${productCategory ? `<p class="product-category">${productCategory}</p>` : ''}
                    <div class="product-price">
                        <span class="current-price">$${productPrice}</span>
                        ${originalPrice ? `<span class="original-price">$${originalPrice}</span>` : ''}
                    </div>
                    <button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCart(${productData})">
                        Add to Cart
                    </button>
                </div>
            </div>`;
    }

    // Load Products from real API
    async function loadProducts(category = null) {
        try {
            const productsContainer = document.querySelector('.products-grid');
            if (productsContainer) {
                productsContainer.innerHTML = '<div class="loading">Loading products...</div>';
            }

            // Remove any search header
            const existingHeader = document.querySelector('.search-results-header');
            if (existingHeader) existingHeader.remove();

            let url = `${API_BASE}/api/v1/products`;
            if (category && category !== 'all') {
                url += `?category=${encodeURIComponent(category)}`;
            }

            const response = await fetch(url);
            if (response.ok) {
                const result = await response.json();
                const products = result.data || [];
                if (products.length > 0) {
                    displayProducts(products);
                } else {
                    displaySampleProducts();
                }
            } else {
                displaySampleProducts();
            }
        } catch (error) {
            console.error('Error loading products:', error);
            displaySampleProducts();
        }
    }

    function displayProducts(products) {
        const productsContainer = document.querySelector('.products-grid');
        if (productsContainer) {
            productsContainer.innerHTML = products.map(createProductCard).join('');
            setTimeout(() => {
                document.querySelectorAll('.product-card').forEach(card => card.classList.add('animate-in'));
            }, 100);
        }
    }

    function displaySampleProducts() {
        const sampleProducts = [
            { _id: '1', name: 'Comfort Cushion', category: 'Comfort Accessories', price: 29.99, image: 'https://via.placeholder.com/300x300?text=Comfort+Cushion' },
            { _id: '2', name: 'Safety Grab Bar', category: 'Home Safety', price: 45.99, image: 'https://via.placeholder.com/300x300?text=Safety+Grab+Bar' },
            { _id: '3', name: 'Easy-Grip Utensils', category: 'Daily Living', price: 19.99, image: 'https://via.placeholder.com/300x300?text=Easy-Grip+Utensils' },
            { _id: '4', name: 'Medication Organizer', category: 'Wellness Tools', price: 15.99, image: 'https://via.placeholder.com/300x300?text=Medication+Organizer' }
        ];
        displayProducts(sampleProducts);
    }

    // Category Cards
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.addEventListener('click', function () {
            const category = this.dataset.category;
            const productsSection = document.querySelector('#products-list');
            if (productsSection) {
                productsSection.scrollIntoView({ behavior: 'smooth' });
                setTimeout(() => {
                    const tabBtn = document.querySelector(`[data-category="${category}"]`);
                    if (tabBtn) {
                        tabBtns.forEach(b => b.classList.remove('active'));
                        tabBtn.classList.add('active');
                        loadProducts(category);
                    }
                }, 500);
            }
        });
    });

    // Category Tabs
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            tabBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            const category = this.dataset.category;
            loadProducts(category === 'all' ? null : category);
        });
    });

    // Newsletter
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function (e) {
            e.preventDefault();
            showNotification('Thank you for subscribing!', 'success');
            this.reset();
        });
    }

    // Initialize
    updateCartCount();
    loadProducts();
    setupCheckout();

    // Global functions
    window.addToCart = addToCart;
    window.toggleWishlist = toggleWishlist;
    window.loadProducts = loadProducts;
    window.quickView = function (productId) {
        showNotification('Quick view coming soon!');
    };

    // Intersection Observer
    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add('animate-in');
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.product-card, .hero-text, .hero-image').forEach(el => observer.observe(el));

    // Resize
    window.addEventListener('resize', function () {
        if (window.innerWidth > 768 && nav) nav.classList.remove('nav-open');
    });

    // ── Auth functions ────────────────────────────────────────────────────────

    function checkAuthStatus() {
        const token = localStorage.getItem('token');
        const userData = JSON.parse(localStorage.getItem('userData') || '{}');
        const userInfo = document.getElementById('userInfo');
        const loginSection = document.getElementById('loginSection');
        const loginPrompt = document.getElementById('loginPrompt');

        if (token && userData && userData.name) {
            if (userInfo) {
                const nameEl = document.getElementById('userName');
                const emailEl = document.getElementById('userEmail');
                const initialEl = document.getElementById('userInitial');
                if (nameEl) nameEl.textContent = userData.name;
                if (emailEl) emailEl.textContent = userData.email || '';
                if (initialEl) initialEl.textContent = (userData.name || 'U').charAt(0).toUpperCase();
                userInfo.style.display = 'block';
            }
            if (loginSection) loginSection.style.display = 'none';
            if (loginPrompt) loginPrompt.style.display = 'none';
        } else {
            if (userInfo) userInfo.style.display = 'none';
            if (loginSection) loginSection.style.display = 'block';
            if (loginPrompt) loginPrompt.style.display = 'block';
        }
    }

    function setupProfileDropdown() {
        const profileIcon = document.querySelector('.profile-icon');
        const userMenu = document.querySelector('.user-menu');
        if (profileIcon && userMenu) {
            profileIcon.addEventListener('click', function (e) {
                e.stopPropagation();
                userMenu.classList.toggle('active');
            });
        }
        document.addEventListener('click', function (e) {
            if (userMenu && !e.target.closest('.profile-dropdown')) {
                userMenu.classList.remove('active');
            }
        });
    }

    function toggleUserMenu() {
        const userMenu = document.querySelector('.user-menu');
        if (userMenu) userMenu.classList.toggle('active');
    }

    function logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('userData');
        localStorage.removeItem('userLoggedIn');
        showNotification('Logged out successfully', 'success');
        setTimeout(() => window.location.href = '/login.html', 1000);
    }

    // ── Checkout ──────────────────────────────────────────────────────────────

    function setupCheckout() {
        const cartSection = document.querySelector('.cart-section');
        if (cartSection && !document.querySelector('.checkout-btn')) {
            const checkoutBtn = document.createElement('button');
            checkoutBtn.className = 'btn-primary checkout-btn';
            checkoutBtn.textContent = 'Proceed to Checkout';
            checkoutBtn.onclick = () => proceedToCheckout();
            cartSection.appendChild(checkoutBtn);
        }
    }

    async function proceedToCheckout() {
        const token = localStorage.getItem('token');
        if (!token) {
            showNotification('Please login to checkout', 'error');
            setTimeout(() => window.location.href = '/login.html', 1500);
            return;
        }
        if (cart.length === 0) {
            showNotification('Your cart is empty', 'error');
            return;
        }

        try {
            const orderData = {
                products: cart.map(item => ({
                    product: item.id,
                    quantity: item.quantity || 1,
                    price: item.price
                }))
            };

            const response = await fetch(`${API_BASE}/api/v1/orders`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(orderData)
            });

            if (response.ok) {
                const result = await response.json();
                cart = [];
                localStorage.setItem('gracewell-cart', JSON.stringify(cart));
                updateCartCount();
                showNotification('Order placed successfully!', 'success');
                showOrderConfirmation(result.data);
            } else {
                const data = await response.json();
                showNotification(data.error || 'Order failed', 'error');
            }
        } catch (error) {
            showNotification('Error placing order', 'error');
        }
    }

    function showOrderConfirmation(order) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.style.cssText = 'display:flex;position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;align-items:center;justify-content:center;';
        modal.innerHTML = `
            <div style="background:#fff;border-radius:12px;padding:32px;max-width:400px;width:90%;text-align:center;">
                <div style="font-size:48px;margin-bottom:16px;">✅</div>
                <h2 style="color:#7c3aed;margin-bottom:8px;">Order Confirmed!</h2>
                <p><strong>Order ID:</strong> #${order._id ? order._id.slice(-6) : 'N/A'}</p>
                <p><strong>Total:</strong> $${order.total ? order.total.toFixed(2) : '0.00'}</p>
                <p><strong>Status:</strong> ${order.status || 'pending'}</p>
                <p style="margin-top:12px;color:#666;">Thank you for your order! We'll send a confirmation shortly.</p>
                <button onclick="this.closest('.modal').remove()" style="margin-top:20px;background:#7c3aed;color:#fff;border:none;padding:12px 24px;border-radius:8px;cursor:pointer;font-size:16px;">Continue Shopping</button>
            </div>`;
        document.body.appendChild(modal);
        modal.addEventListener('click', function (e) {
            if (e.target === modal) modal.remove();
        });
    }

    // Global exports
    window.toggleUserMenu = toggleUserMenu;
    window.logout = logout;
    window.proceedToCheckout = proceedToCheckout;
    window.showNotification = showNotification;
});