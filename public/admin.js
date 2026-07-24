/**
 * GraceWell™ Admin Dashboard
 * Core functionality for the admin panel
 */

// Global state
const state = {
    currentUser: null,
    currentProduct: null,
    selectedProducts: new Set(),
    filters: {
        status: 'all',
        category: 'all',
        search: ''
    },
    pagination: {
        page: 1,
        limit: 10,
        total: 0
    },
    sort: {
        field: 'createdAt',
        order: 'desc'
    }
};

// API Configuration
const API_BASE_URL = 'http://localhost:5000/api/v1';
const DEFAULT_HEADERS = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('token')}`
};

// Main initialization when DOM is loaded
document.addEventListener('DOMContentLoaded', async () => {
    try {
        // Check authentication and load user data
        await checkAdminAuth();
        
        // Initialize UI components
        initializeUI();
        
        // Load initial data in parallel
        await Promise.all([
            loadDashboardStats(),
            loadProducts(),
            loadOrders(),
            loadUsers(),
            loadInventory()
        ]);
        
        // Setup event listeners
        setupEventListeners();
        
        // Initialize charts
        initializeCharts();
        
        // Show welcome notification
        showNotification('Admin dashboard loaded successfully', 'success');
    } catch (error) {
        console.error('Initialization error:', error);
        showNotification('Failed to initialize dashboard', 'error');
    }
});

// Initialize UI components
function initializeUI() {
    setupNavigation();
    setupProfileDropdown();
    setupDataTables();
    setupDateRangePickers();
    setupBulkOperations();
}

// Setup event listeners
function setupEventListeners() {
    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        const profileDropdown = document.querySelector('.profile-dropdown');
        const userMenu = document.getElementById('adminUserMenu');
        const profileIcon = profileDropdown?.querySelector('.profile-icon');
        
        if (profileIcon?.contains(e.target)) {
            userMenu.classList.toggle('show');
        } else if (profileDropdown && !profileDropdown.contains(e.target)) {
            userMenu.classList.remove('show');
        }
    });
    
    // Search functionality
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(handleSearch, 300));
    }
    
    // Filter changes
    const filterSelects = document.querySelectorAll('.filter-select');
    filterSelects.forEach(select => {
        select.addEventListener('change', handleFilterChange);
    });
}

// Debounce function for search
function debounce(func, wait) {
    let timeout;
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}

/**
 * Check if user is authenticated and has admin role
 * @returns {Promise<boolean>} True if authenticated as admin
 */
async function checkAdminAuth() {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    
    // Basic validation
    if (!token || !user.role) {
        redirectToLogin();
        return false;
    }
    
    // If already verified recently, use cached data
    if (user.lastVerified && (Date.now() - new Date(user.lastVerified).getTime() < 5 * 60 * 1000)) {
        updateUserUI(user);
        return true;
    }
    
    try {
        // Verify token with server
        const response = await fetch(`${API_BASE_URL}/auth/verify-token`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (!response.ok) {
            throw new Error('Invalid or expired token');
        }
        
        const data = await response.json();
        
        // Verify admin role
        if (data.user.role !== 'admin') {
            throw new Error('Insufficient permissions');
        }
        
        // Update last verified timestamp
        data.user.lastVerified = new Date().toISOString();
        
        // Update local user data
        localStorage.setItem('user', JSON.stringify(data.user));
        updateUserUI(data.user);
        
        return true;
    } catch (error) {
        console.error('Auth check failed:', error);
        showNotification('Session expired. Please log in again.', 'warning');
        await logout();
        return false;
    }
}

/**
 * Update UI with user information
 * @param {Object} user - User object
 */
function updateUserUI(user) {
    const adminNameElement = document.getElementById('adminName');
    const adminEmailElement = document.getElementById('adminEmail');
    const adminAvatarElement = document.getElementById('adminAvatar');
    
    if (adminNameElement) adminNameElement.textContent = user.name || 'Admin';
    if (adminEmailElement) adminEmailElement.textContent = user.email || 'admin@example.com';
    
    // Generate avatar with initials
    if (adminAvatarElement) {
        const name = user.name || 'A';
        const initials = name.split(' ')
            .filter(Boolean)
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
        
        adminAvatarElement.textContent = initials;
        
        // Add random background color based on name
        const colors = ['#4CAF50', '#2196F3', '#9C27B0', '#FF9800', '#E91E63'];
        const colorIndex = (name.length + user.email?.length || 0) % colors.length;
        adminAvatarElement.style.backgroundColor = colors[colorIndex];
    }
}

/**
 * Handle user logout
 * @returns {Promise<void>}
 */
async function logout() {
    try {
        // Call server to invalidate token
        await fetch(`${API_BASE_URL}/auth/logout`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
    } catch (error) {
        console.error('Logout error:', error);
    } finally {
        // Clear local storage and redirect
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        redirectToLogin();
    }
}

/**
 * Redirect to login page with return URL
 */
function redirectToLogin() {
    const returnUrl = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.href = `login.html?returnUrl=${returnUrl}`;
}

/**
 * Get current user data
 * @returns {Object} User object
 */
function getCurrentUser() {
    return JSON.parse(localStorage.getItem('user') || '{}');
}

/**
 * Check if current user has specific permission
 * @param {string} permission - Permission to check
 * @returns {boolean} True if user has permission
 */
function hasPermission(permission) {
    const user = getCurrentUser();
    return user.permissions?.includes(permission) || user.role === 'admin';
}

// Setup profile dropdown functionality
function setupProfileDropdown() {
    const profileDropdown = document.querySelector('.profile-dropdown');
    if (!profileDropdown) return;
    
    // Load user data if available
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user) {
        updateAdminProfileUI(user);
    }
}

// Navigation setup
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.admin-section');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetSection = this.dataset.section;
            
            // Update active nav link
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            
            // Show target section
            sections.forEach(section => {
                section.classList.remove('active');
                if (section.id === targetSection) {
                    section.classList.add('active');
                }
            });
        });
    });
}

// Dashboard initialization
function initializeDashboard() {
    // Product form handling
    const productForm = document.getElementById('productForm');
    if (productForm) {
        productForm.addEventListener('submit', handleProductSubmit);
    }
    
    // Search and filter functionality
    const productSearch = document.getElementById('productSearch');
    if (productSearch) {
        productSearch.addEventListener('input', filterProducts);
    }
    
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', filterProducts);
    }
}

// Load dashboard statistics
async function loadDashboardStats() {
    try {
        const response = await fetch('/api/dashboard/stats', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        if (response.ok) {
            const stats = await response.json();
            
            document.getElementById('totalProducts').textContent = stats.totalProducts;
            document.getElementById('totalOrders').textContent = stats.totalOrders;
            document.getElementById('totalUsers').textContent = stats.totalUsers;
            document.getElementById('totalRevenue').textContent = `$${stats.totalRevenue.toFixed(2)}`;
            
            // Add low stock alerts
            if (stats.lowStockProducts && stats.lowStockProducts.length > 0) {
                showLowStockAlert(stats.lowStockProducts);
            }
        }
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
        showNotification('Error loading dashboard stats', 'error');
    }
}

// Show low stock alerts
function showLowStockAlert(lowStockProducts) {
    const alertContainer = document.querySelector('.alerts-section');
    if (alertContainer) {
        const alertHTML = `
            <div class="alert alert-warning">
                <h4>⚠️ Low Stock Alert</h4>
                <p>${lowStockProducts.length} product(s) are running low on stock:</p>
                <ul>
                    ${lowStockProducts.map(product => 
                        `<li><strong>${product.name}</strong> - Only ${product.stock} left (Min: ${product.minStock})</li>`
                    ).join('')}
                </ul>
                <button class="btn-primary" onclick="loadInventory()">View Inventory</button>
            </div>
        `;
        alertContainer.innerHTML = alertHTML;
    }
}

// Wishlist functionality
function toggleWishlist(productId) {
    const wishlistButton = document.querySelector(`.product-wishlist[onclick*="${productId}"]`);
    if (wishlistButton) {
        wishlistButton.classList.toggle('active');
        wishlistButton.innerHTML = wishlistButton.classList.contains('active') ? '❤️' : '♡';
        
        // Here you would typically make an API call to update the wishlist on the server
        // For now, we'll just show a notification
        const productName = wishlistButton.closest('.product-card').querySelector('.product-title')?.textContent || 'Product';
        const action = wishlistButton.classList.contains('active') ? 'added to' : 'removed from';
        showNotification(`${productName} ${action} your wishlist`, 'success');
    }
}

// Cart functionality
async function addToCart(productId) {
    try {
        const token = localStorage.getItem('token');
        const addToCartButton = document.querySelector(`.add-to-cart[onclick*="${productId}"]`);
        
        if (addToCartButton) {
            // Show loading state
            const originalText = addToCartButton.innerHTML;
            addToCartButton.disabled = true;
            addToCartButton.innerHTML = 'Adding...';
            addToCartButton.style.opacity = '0.8';
            
            // Here you would typically make an API call to add the item to cart
            // For now, we'll simulate a successful API call
            await new Promise(resolve => setTimeout(resolve, 800));
            
            // Show success state
            addToCartButton.innerHTML = 'Added to Cart ✓';
            addToCartButton.style.backgroundColor = '#4BB543';
            
            // Update cart count in the header if it exists
            const cartCount = document.querySelector('.cart-count');
            if (cartCount) {
                const currentCount = parseInt(cartCount.textContent) || 0;
                cartCount.textContent = currentCount + 1;
                cartCount.style.display = 'flex';
            }
            
            // Show success notification
            const productName = addToCartButton.closest('.product-card').querySelector('.product-title')?.textContent || 'Item';
            showNotification(`${productName} added to cart!`, 'success');
            
            // Reset button after delay
            setTimeout(() => {
                addToCartButton.innerHTML = originalText;
                addToCartButton.style.backgroundColor = '';
                addToCartButton.disabled = false;
                addToCartButton.style.opacity = '1';
            }, 2000);
        }
    } catch (error) {
        console.error('Error adding to cart:', error);
        showNotification('Failed to add item to cart. Please try again.', 'error');
        
        // Reset button on error
        const addToCartButton = document.querySelector(`.add-to-cart[onclick*="${productId}"]`);
        if (addToCartButton) {
            addToCartButton.disabled = false;
            addToCartButton.innerHTML = 'Add to Cart';
            addToCartButton.style.opacity = '1';
        }
    }
}

        }

// Product Management State
const productState = {
    currentPage: 1,
    itemsPerPage: 10,
    totalItems: 0,
    searchQuery: '',
    filters: {
        category: 'all',
        status: 'all',
        stockStatus: 'all',
        priceRange: { min: 0, max: 10000 },
        dateRange: { start: null, end: null }
    },
    sortBy: 'createdAt',
    sortOrder: 'desc',
    selectedProducts: new Set(),
    currentView: 'table' // 'table' or 'grid'
};

// Initialize product management when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Load initial products
    loadProducts();
    
    // Set up search functionality
    const searchInput = document.getElementById('productSearch');
    if (searchInput) {
        searchInput.addEventListener('input', debounce((e) => {
            productState.searchQuery = e.target.value;
            loadProducts(1);
        }, 300));
    }
    
    // Set up filter changes
    const filterSelects = document.querySelectorAll('.product-filter');
    filterSelects.forEach(select => {
        select.addEventListener('change', (e) => {
            const { name, value } = e.target;
            if (name in productState.filters) {
                productState.filters[name] = value;
            }
            loadProducts(1);
        });
    });
    
    // Set up sort functionality
    const sortSelect = document.getElementById('productSort');
    if (sortSelect) {
        sortSelect.addEventListener('change', (e) => {
            const [field, order] = e.target.value.split('_');
            productState.sortBy = field;
            productState.sortOrder = order;
            loadProducts(1);
        });
    }
});

/**
 * Load products with pagination, filtering, and sorting
 */
async function loadProducts(page = 1) {
    try {
        showLoader('#productsTable, #productsGrid');
        productState.currentPage = page;
        
        // Build query params
        const params = new URLSearchParams({
            page: productState.currentPage,
            limit: productState.itemsPerPage,
            search: productState.searchQuery,
            sort: `${productState.sortOrder === 'desc' ? '-' : ''}${productState.sortBy}`
        });
        
        // Add filters to params
        Object.entries(productState.filters).forEach(([key, value]) => {
            if (value !== null && value !== undefined && value !== '') {
                if (typeof value === 'object') {
                    Object.entries(value).forEach(([subKey, subValue]) => {
                        if (subValue !== null && subValue !== undefined) {
                            params.append(`${key}[${subKey}]`, subValue);
                        }
                    });
                } else {
                    params.append(key, value);
                }
            }
        });
        
        // Make API request
        const response = await fetch(`${API_BASE_URL}/products?${params}`, {
            headers: DEFAULT_HEADERS
        });
        
        if (!response.ok) throw new Error('Failed to load products');
        
        const { products, total, pages } = await response.json();
        productState.totalItems = total;
        
        // Update dashboard stats
        const totalProductsEl = document.getElementById('totalProducts');
        if (totalProductsEl) {
            totalProductsEl.textContent = total;
        }
        
        // Render products based on current view
        if (productState.currentView === 'table') {
            renderProductsTable(products);
        } else {
            renderProductsGrid(products);
        }
        
        // Update pagination
        renderPagination(pages);
        
        // Update product count
        updateProductCounts(total);
        
    } catch (error) {
        console.error('Error loading products:', error);
        showNotification('Failed to load products. Please try again.', 'error');
    } finally {
        hideLoader('#productsTable, #productsGrid');
    }
}

/**
 * Render products in table view
 */
function renderProductsTable(products) {
    const tbody = document.querySelector('#productsTable tbody');
    if (!tbody) return;
    
    if (!products || products.length === 0) {
        tbody.innerHTML = [
            '<tr>',
            '  <td colspan="9" class="text-center py-4">',
            '    No products found. Try adjusting your search or filters.',
            '  </td>',
            '</tr>'
        ].join('');
        return;
    }
    
    const rows = products.map(product => {
        const isSelected = productState.selectedProducts.has(product._id);
        const inStock = product.inStock;
        const stockClass = inStock ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
        const stockText = inStock ? 'In Stock' : 'Out of Stock';
        const productImage = product.images && product.images[0] ? product.images[0] : 'https://via.placeholder.com/60';
        const productName = escapeHtml(product.name || '');
        const sku = product.sku ? escapeHtml(product.sku) : 'N/A';
        const category = product.category ? escapeHtml(product.category) : 'Uncategorized';
        const price = product.price ? product.price.toFixed(2) : '0.00';
        const stock = product.stock || 0;
        const createdAt = product.createdAt ? new Date(product.createdAt).toLocaleDateString() : 'N/A';
        
        return [
            '<tr data-id="' + product._id + '" class="' + (inStock ? '' : 'opacity-60') + '">',
            '  <td class="px-4 py-3">',
            '    <input type="checkbox" class="product-checkbox" value="' + product._id + '"',
            isSelected ? ' checked' : '', '>',
            '  </td>',
            '  <td class="px-4 py-3">',
            '    <div class="flex items-center">',
            '      <img src="' + productImage + '" alt="' + productName + '"',
            '           class="w-10 h-10 rounded-md object-cover">',
            '      <div class="ml-3">',
            '        <div class="font-medium">' + productName + '</div>',
            '        <div class="text-sm text-gray-500">SKU: ' + sku + '</div>',
            '      </div>',
            '    </div>',
            '  </td>',
            '  <td class="px-4 py-3">',
            '    <span class="px-2 py-1 text-xs rounded-full ' + stockClass + '">',
            '      ' + stockText,
            '    </span>',
            '  </td>',
            '  <td class="px-4 py-3">' + category + '</td>',
            '  <td class="px-4 py-3">$' + price + '</td>',
            '  <td class="px-4 py-3">' + stock + '</td>',
            '  <td class="px-4 py-3">' + createdAt + '</td>',
            '  <td class="px-4 py-3">',
            '    <div class="flex items-center space-x-2">',
            '      <button class="text-blue-600 hover:text-blue-900 edit-product"',
            '              data-id="' + product._id + '"',
            '              title="Edit Product">',
            '        <i class="fas fa-edit"></i>',
            '      </button>',
            '      <button class="text-red-600 hover:text-red-900 delete-product"',
            '              data-id="' + product._id + '"',
            '              title="Delete Product">',
            '        <i class="fas fa-trash"></i>',
            '      </button>',
            '    </div>',
            '  </td>',
            '</tr>'
        ].join('');
    }).join('');
    
    tbody.innerHTML = rows;
    setupProductRowEvents();
}

/**
 * Set up event listeners for product rows
 */
function setupProductRowEvents() {
    // Checkbox selection
    const checkboxes = document.querySelectorAll('.product-checkbox');
    checkboxes.forEach(function(checkbox) {
        checkbox.addEventListener('change', function(e) {
            const productId = e.target.value;
            if (e.target.checked) {
                productState.selectedProducts.add(productId);
            } else {
                productState.selectedProducts.delete(productId);
            }
            updateBulkActions();
        });
    });
    
    // Edit button
    const editButtons = document.querySelectorAll('.edit-product');
    editButtons.forEach(function(btn) {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const productId = this.getAttribute('data-id');
            if (productId) {
                editProduct(productId);
            }
        });
    });
    
    // Delete button
    const deleteButtons = document.querySelectorAll('.delete-product');
    deleteButtons.forEach(function(btn) {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const productId = this.getAttribute('data-id');
            if (productId && confirm('Are you sure you want to delete this product?')) {
                deleteProduct(productId);
            }
        });
    });
}

/**
 * Update bulk action buttons based on selection
 */
function updateBulkActions() {
    var hasSelection = productState.selectedProducts.size > 0;
    var bulkActions = document.querySelector('.bulk-actions');
    var selectedCount = document.querySelector('.selected-count');
    
    if (bulkActions) {
        bulkActions.style.display = hasSelection ? 'flex' : 'none';
    }
    
    if (selectedCount) {
        selectedCount.textContent = productState.selectedProducts.size + ' selected';
    }
    
    // Update checkboxes
    var checkboxes = document.querySelectorAll('.product-checkbox');
    checkboxes.forEach(function(checkbox) {
        var productId = checkbox.value;
        checkbox.checked = productState.selectedProducts.has(productId);
    });
}

/**
 * Render pagination controls
 */
function renderPagination(totalPages) {
    const pagination = document.querySelector('.pagination');
    if (!pagination) return;
    
    let html = `
        <div class="flex items-center justify-between">
            <div class="text-sm text-gray-700">
                Showing <span class="font-medium">
                    ${(productState.currentPage - 1) * productState.itemsPerPage + 1}
                </span> to 
                <span class="font-medium">
                    ${Math.min(productState.currentPage * productState.itemsPerPage, productState.totalItems)}
                </span> of 
                <span class="font-medium">${productState.totalItems}</span> results
            </div>
            <div class="flex space-x-2">
                <button class="px-3 py-1 border rounded ${productState.currentPage === 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'}"
                        ${productState.currentPage === 1 ? 'disabled' : ''}
                        onclick="loadProducts(${productState.currentPage - 1})">
                    Previous
                </button>
                ${Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const page = i + 1;
                    return `
                        <button class="px-3 py-1 border rounded ${productState.currentPage === page ? 'bg-blue-600 text-white' : 'hover:bg-gray-50'}"
                                onclick="loadProducts(${page})">
                            ${page}
                        </button>`;
                }).join('')}
                <button class="px-3 py-1 border rounded ${productState.currentPage >= totalPages ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'}"
                        ${productState.currentPage >= totalPages ? 'disabled' : ''}
                        onclick="loadProducts(${productState.currentPage + 1})">
                    Next
                </button>
            </div>
        </div>
    `;
    
    pagination.innerHTML = html;
}

/**
 * Update product counts in the UI
 */
function updateProductCounts(total) {
    const productCount = document.getElementById('productCount');
    if (productCount) {
        productCount.textContent = `${total} products`;
    }
}

// Initialize product management when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Load initial products
    loadProducts();
    
    // Set up search functionality
    const searchInput = document.getElementById('productSearch');
    if (searchInput) {
        searchInput.addEventListener('input', debounce((e) => {
            productState.searchQuery = e.target.value;
            loadProducts(1);
        }, 300));
    }
    
    // Set up filter changes
    const filterSelects = document.querySelectorAll('.product-filter');
    filterSelects.forEach(select => {
        select.addEventListener('change', (e) => {
            const { name, value } = e.target;
            if (name in productState.filters) {
                productState.filters[name] = value;
            }
            loadProducts(1);
        });
    });
    
    // Set up sort functionality
    const sortSelect = document.getElementById('productSort');
    if (sortSelect) {
        sortSelect.addEventListener('change', (e) => {
            const [field, order] = e.target.value.split('_');
            productState.sortBy = field;
            productState.sortOrder = order;
            loadProducts(1);
        });
    }
});

// Helper function to escape HTML
function escapeHtml(unsafe) {
    if (!unsafe) return '';
    return unsafe
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
                    '<td><input type="checkbox" value="' + product._id + '" class="product-checkbox" onchange="updateBulkActionButtons()"></td>' +
                    '<td><img src="' + (product.image || 'https://via.placeholder.com/50') + '" alt="' + escapeHtml(product.name) + '" style="width: 50px; height: 50px; object-fit: cover;"></td>' +
                    '<td class="product-name">' + escapeHtml(product.name) + '</td>' +
                    '<td class="product-category">' + (product.category ? escapeHtml(product.category) : 'Uncategorized') + '</td>' +
                    '<td class="product-price">$' + parseFloat(product.price || 0).toFixed(2) + '</td>' +
                    '<td class="product-stock ' + (product.stock <= 5 ? 'low' : product.stock <= 20 ? 'medium' : 'high') + '">' + (product.stock || 0) + '</td>' +
                    '<td><span class="status ' + (product.stock > 0 ? 'in-stock' : 'out-of-stock') + '">' + (product.stock > 0 ? 'In Stock' : 'Out of Stock') + '</span></td>' +
                    '<td class="actions">' +
                    '  <button onclick="editProduct(\'' + product._id + '\')" class="btn-small" title="Edit">✏️</button>' +
                    '  <button onclick="deleteProduct(\'' + product._id + '\')" class="btn-small btn-danger" title="Delete">🗑️</button>' +
                    '</td>';
            }).join('');
        }
        
        // Update grid view with new card design
        const grid = document.getElementById('productsGrid');
        if (grid) {
            grid.innerHTML = products.map(function(product) {
                return [
                    '<div class="product-card" data-id="' + product._id + '">',
                    product.stock <= 5 ? '<span class="product-badge">Low Stock</span>' : '',
                    '<button class="product-wishlist" onclick="toggleWishlist(\'' + product._id + '\')">',
                    '  ♡',
                    '</button>',
                    '<div class="product-image-container">',
                    '  <img src="' + (product.image || 'https://via.placeholder.com/300') + '" alt="' + escapeHtml(product.name) + '" class="product-image">',
                    '</div>',
                    '<div class="product-details">',
                    '  <p class="product-category">' + (product.category ? escapeHtml(product.category) : 'Uncategorized') + '</p>',
                    '  <h3 class="product-title">' + escapeHtml(product.name) + '</h3>',
                    '  <div class="product-rating">',
                    '    ' + '★'.repeat(5),
                    '    <span class="reviews">(' + (Math.floor(Math.random() * 100) + 1) + ')</span>',
                    '  </div>',
                    '  <div class="product-price">',
                    '    <span class="current-price">$' + parseFloat(product.price * 0.9 || 0).toFixed(2) + '</span>',
                    '    <span class="original-price">$' + parseFloat(product.price || 0).toFixed(2) + '</span>',
                    '    <span class="discount-badge">10% OFF</span>',
                    '  </div>',
                    '  <button class="add-to-cart" onclick="addToCart(\'' + product._id + '\')">',
                    '    <i>🛒</i> Add to Cart',
                    '  </button>',
                    '</div>',
                    '<div class="admin-actions">',
                    '  <input type="checkbox" value="' + product._id + '" class="product-checkbox" onchange="updateBulkActionButtons()">',
                    '  <button onclick="editProduct(\'' + product._id + '\')" class="btn-icon" title="Edit">✏️</button>',
                    '  <button onclick="deleteProduct(\'' + product._id + '\')" class="btn-icon btn-danger" title="Delete">🗑️</button>',
                    '</div>',
                    '</div>'
                ].join('');
            }).join('');
        }
        
        // Initialize view preference
        const viewPreference = localStorage.getItem('adminViewPreference') || 'grid';
        toggleView(viewPreference);
        
    } catch (error) {
        console.error('Error loading products:', error);
        showNotification('Failed to load products. Please try again.', 'error');
    }
}

// Toggle between grid and table views
function toggleView(view) {
    const gridView = document.getElementById('productsGrid');
    const tableView = document.getElementById('productsTable');
    const gridBtn = document.getElementById('gridViewBtn');
    const tableBtn = document.getElementById('tableViewBtn');
    
    if (view === 'grid') {
        if (gridView) gridView.style.display = 'grid';
        if (tableView) tableView.style.display = 'none';
        if (gridBtn) gridBtn.classList.add('active');
        if (tableBtn) tableBtn.classList.remove('active');
    } else {
        if (gridView) gridView.style.display = 'none';
        if (tableView) tableView.style.display = 'block';
        if (gridBtn) gridBtn.classList.remove('active');
        if (tableBtn) tableBtn.classList.add('active');
    }
    
    // Save view preference
    localStorage.setItem('adminViewPreference', view);
}

async function handleProductSubmit(e) {
    e.preventDefault();
    
    try {
        const token = localStorage.getItem('token');
        if (!token) {
            showNotification('Please log in to manage products', 'error');
            return;
        }

        const form = e.target;
        const formData = new FormData(form);
        
        // Basic form validation
        const name = formData.get('name');
        const price = parseFloat(formData.get('price'));
        const stock = parseInt(formData.get('stock'));
        
        if (!name || name.trim() === '') {
            throw new Error('Product name is required');
        }
        
        if (isNaN(price) || price <= 0) {
            throw new Error('Please enter a valid price');
        }
        
        if (isNaN(stock) || stock < 0) {
            throw new Error('Please enter a valid stock quantity');
        }
        
        const productData = {
            name: name.trim(),
            category: formData.get('category') || 'Uncategorized',
            price: price,
            stock: stock,
            image: formData.get('image') || 'https://via.placeholder.com/300',
            description: formData.get('description') || ''
        };
        
        // Show loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner">Saving...</span>';
        
        const url = currentProduct ? `/api/products/${currentProduct._id}` : '/api/products';
        const method = currentProduct ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(productData)
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to save product');
        }
        
        showNotification(
            currentProduct ? 'Product updated successfully!' : 'Product added successfully!', 
            'success'
        );
        
        // Reset form and close modal
        if (!currentProduct) {
            form.reset();
        }
        closeModal();
        
        // Refresh data
        await Promise.all([
            loadProducts(),
            loadDashboardStats()
        ]);
        
    } catch (error) {
        console.error('Error saving product:', error);
        showNotification(error.message || 'Error saving product', 'error');
    } finally {
        // Reset button state
        const submitBtn = e.target.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = currentProduct ? 'Update Product' : 'Add Product';
        }
    }
}

function showAddProductModal() {
    try {
        currentProduct = null;
        const form = document.getElementById('productForm');
        if (form) {
            form.reset();
            
            // Set default values
            document.getElementById('productStock').value = '0';
            document.getElementById('productPrice').value = '0.00';
            
            // Update UI
            document.getElementById('modalTitle').textContent = 'Add New Product';
            
            // Update submit button text
            const submitBtn = form.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.textContent = 'Add Product';
                submitBtn.disabled = false;
            }
            
            // Show the modal
            document.getElementById('productModal').style.display = 'block';
        } else {
            throw new Error('Could not find product form');
        }
    } catch (error) {
        console.error('Error showing add product modal:', error);
        showNotification('Error preparing to add new product', 'error');
    }
}

async function editProduct(productId) {
    try {
        const token = localStorage.getItem('token');
        if (!token) {
            showNotification('Please log in to edit products', 'error');
            return;
        }

        const response = await fetch(`/api/products/${productId}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Failed to load product');
        }
        
        const product = await response.json();
        currentProduct = product;
        
        // Populate form fields
        document.getElementById('modalTitle').textContent = 'Edit Product';
        document.getElementById('productName').value = product.name || '';
        document.getElementById('productCategory').value = product.category || '';
        document.getElementById('productPrice').value = product.price || '';
        document.getElementById('productStock').value = product.stock || 0;
        document.getElementById('productImage').value = product.image || '';
        document.getElementById('productDescription').value = product.description || '';
        
        // Show the modal
        document.getElementById('productModal').style.display = 'block';
        
        // Update submit button text
        const submitBtn = document.querySelector('#productForm button[type="submit"]');
        if (submitBtn) {
            submitBtn.textContent = 'Update Product';
        }
        
    } catch (error) {
        console.error('Error loading product:', error);
        showNotification(error.message || 'Error loading product', 'error');
    }
}

async function deleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product? This action cannot be undone.')) return;
    
    try {
        const token = localStorage.getItem('token');
        if (!token) {
            showNotification('Please log in to delete products', 'error');
            return;
        }

        const response = await fetch(`/api/products/${productId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Failed to delete product');
        }
        
        showNotification('Product deleted successfully!', 'success');
        
        // Refresh the products list and dashboard stats
        await Promise.all([
            loadProducts(),
            loadDashboardStats()
        ]);
        
    } catch (error) {
        console.error('Error deleting product:', error);
        showNotification(error.message || 'Error deleting product', 'error');
    }
}

// Bulk Operations
function setupBulkOperations() {
    const selectAllCheckbox = document.getElementById('selectAll');
    if (selectAllCheckbox) {
        selectAllCheckbox.addEventListener('change', function() {
            const checkboxes = document.querySelectorAll('.product-checkbox');
            checkboxes.forEach(checkbox => {
                checkbox.checked = this.checked;
            });
            updateBulkActionButtons();
        });
    }
    
    // Add bulk action buttons
    const bulkActionsContainer = document.querySelector('.bulk-actions');
    if (bulkActionsContainer) {
        bulkActionsContainer.innerHTML = `
            <button class="btn-secondary" onclick="bulkDelete()" disabled>Delete Selected</button>
            <button class="btn-secondary" onclick="bulkUpdateStock()" disabled>Update Stock</button>
            <button class="btn-secondary" onclick="exportProducts()">Export CSV</button>
        `;
    }
}

// Update bulk action buttons state
function updateBulkActionButtons() {
    const selectedProducts = document.querySelectorAll('.product-checkbox:checked');
    const bulkButtons = document.querySelectorAll('.bulk-actions button:not(:last-child)');
    
    bulkButtons.forEach(button => {
        button.disabled = selectedProducts.length === 0;
    });
}

// Bulk delete products
async function bulkDelete() {
    const selectedProducts = document.querySelectorAll('.product-checkbox:checked');
    if (selectedProducts.length === 0) {
        showNotification('Please select products to delete', 'warning');
        return;
    }
    
    if (!confirm(`Are you sure you want to delete ${selectedProducts.length} product(s)?`)) return;
    
    const productIds = Array.from(selectedProducts).map(checkbox => checkbox.value);
    
    try {
        const response = await fetch('/api/products/bulk-delete', {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({ productIds })
        });
        
        if (response.ok) {
            showNotification(`${selectedProducts.length} product(s) deleted successfully!`, 'success');
            loadProducts();
            loadDashboardStats();
        } else {
            const data = await response.json();
            showNotification(data.message, 'error');
        }
    } catch (error) {
        showNotification('Error deleting products', 'error');
    }
}

// Bulk update stock
async function bulkUpdateStock() {
    const selectedProducts = document.querySelectorAll('.product-checkbox:checked');
    if (selectedProducts.length === 0) {
        showNotification('Please select products to update', 'warning');
        return;
    }
    
    const stockChange = prompt('Enter stock change (+10 to add, -5 to subtract):', '+0');
    if (!stockChange) return;
    
    const change = parseInt(stockChange);
    if (isNaN(change)) {
        showNotification('Please enter a valid number', 'error');
        return;
    }
    
    const productIds = Array.from(selectedProducts).map(checkbox => checkbox.value);
    
    try {
        const response = await fetch('/api/products/bulk-update-stock', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({ productIds, stockChange: change })
        });
        
        if (response.ok) {
            showNotification(`Stock updated for ${selectedProducts.length} product(s)!`, 'success');
            loadProducts();
            loadInventory();
        } else {
            const data = await response.json();
            showNotification(data.message, 'error');
        }
    } catch (error) {
        showNotification('Error updating stock', 'error');
    }
}

// Export products to CSV
function exportProducts() {
    const products = Array.from(document.querySelectorAll('.product-row')).map(row => {
        return {
            name: row.querySelector('.product-name').textContent,
            category: row.querySelector('.product-category').textContent,
            price: row.querySelector('.product-price').textContent,
            stock: row.querySelector('.product-stock').textContent,
            description: row.querySelector('.product-description')?.textContent || ''
        };
    });
    
    const csvContent = convertToCSV(products);
    downloadCSV(csvContent, 'gracewell-products.csv');
}

// Convert data to CSV format
function convertToCSV(data) {
    const headers = Object.keys(data[0]);
    const csvRows = [headers.join(',')];
    
    for (const row of data) {
        const values = headers.map(header => {
            const value = row[header];
            return `"${value}"`;
        });
        csvRows.push(values.join(','));
    }
    
    return csvRows.join('\n');
}

// Download CSV file
function downloadCSV(content, filename) {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function closeModal() {
    document.getElementById('productModal').style.display = 'none';
    currentProduct = null;
}

// Order management
async function loadOrders() {
    try {
        const response = await fetch('/api/orders', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        if (response.ok) {
            const orders = await response.json();
            
            const tbody = document.getElementById('ordersTableBody');
            if (tbody) {
                tbody.innerHTML = orders.map(order => `
                    <tr>
                        <td>#${order._id.slice(-6)}</td>
                        <td>${order.userId?.name || 'Unknown'}</td>
                        <td>${order.products.length} items</td>
                        <td>$${order.total.toFixed(2)}</td>
                        <td><span class="status ${order.status}">${order.status}</span></td>
                        <td>${new Date(order.createdAt).toLocaleDateString()}</td>
                        <td>
                            <select onchange="updateOrderStatus('${order._id}', this.value)">
                                <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Pending</option>
                                <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>Processing</option>
                                <option value="shipped" ${order.status === 'shipped' ? 'selected' : ''}>Shipped</option>
                                <option value="completed" ${order.status === 'completed' ? 'selected' : ''}>Completed</option>
                                <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
                            </select>
                        </td>
                    </tr>
                `).join('');
            }
        }
    } catch (error) {
        console.error('Error loading orders:', error);
    }
}

async function updateOrderStatus(orderId, status) {
    try {
        const response = await fetch(`/api/orders/${orderId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({ status })
        });
        
        if (response.ok) {
            showNotification('Order status updated!', 'success');
            loadDashboardStats();
        } else {
            const data = await response.json();
            showNotification(data.message, 'error');
        }
    } catch (error) {
        showNotification('Error updating order status', 'error');
    }
}

// User management
async function loadUsers() {
    try {
        const response = await fetch('/api/users', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        if (response.ok) {
            const users = await response.json();
            
            const tbody = document.getElementById('usersTableBody');
            if (tbody) {
                tbody.innerHTML = users.map(user => `
                    <tr>
                        <td>${user.name}</td>
                        <td>${user.email}</td>
                        <td>${new Date(user.createdAt).toLocaleDateString()}</td>
                        <td>0</td>
                        <td><span class="status active">Active</span></td>
                        <td>
                            <button onclick="viewUserDetails('${user._id}')" class="btn-small">View</button>
                        </td>
                    </tr>
                `).join('');
            }
        }
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

// Inventory management
async function loadInventory() {
    try {
        const response = await fetch('/api/products');
        const products = await response.json();
        
        // Load inventory table
        const tbody = document.getElementById('inventoryTableBody');
        if (tbody) {
            tbody.innerHTML = products.map(product => `
                <tr>
                    <td>${product.name}</td>
                    <td>${product.stock}</td>
                    <td>${product.minStock || 5}</td>
                    <td>${new Date(product.createdAt).toLocaleDateString()}</td>
                    <td>
                        <button onclick="updateStock('${product._id}')" class="btn-small">Update</button>
                    </td>
                </tr>
            `).join('');
        }
        
        // Load low stock alerts
        const lowStockProducts = products.filter(p => p.stock <= (p.minStock || 5));
        const alertsContainer = document.getElementById('lowStockAlerts');
        if (alertsContainer) {
            alertsContainer.innerHTML = lowStockProducts.map(product => `
                <div class="alert-item">
                    <span class="alert-icon">⚠️</span>
                    <span class="alert-text">${product.name} is low on stock (${product.stock} remaining)</span>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Error loading inventory:', error);
    }
}

// Utility functions
function filterProducts() {
    const searchTerm = document.getElementById('productSearch').value.toLowerCase();
    const categoryFilter = document.getElementById('categoryFilter').value;
    const rows = document.querySelectorAll('#productsTableBody tr');
    
    rows.forEach(row => {
        const name = row.cells[1].textContent.toLowerCase();
        const category = row.cells[2].textContent.toLowerCase();
        
        const matchesSearch = name.includes(searchTerm);
        const matchesCategory = !categoryFilter || category === categoryFilter;
        
        row.style.display = matchesSearch && matchesCategory ? '' : 'none';
    });
}

function showNotification(message, type = 'info') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.style.display = 'block';
    
    setTimeout(() => {
        notification.style.display = 'none';
    }, 3000);
}

function logout() {
    // Show logout confirmation
    if (confirm('Are you sure you want to log out?')) {
        // Clear auth data
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        
        // Show logout message
        showNotification('You have been logged out successfully', 'success');
        
        // Redirect to login page after a short delay
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1000);
    }
}

// Global functions for onclick handlers
window.showAddProductModal = showAddProductModal;
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
window.closeModal = closeModal;
window.updateOrderStatus = updateOrderStatus;
window.logout = logout; 