// Checkout Page JavaScript with Stripe Integration

let stripe;
let elements;
let card;
let paymentButton;
let clientSecret;

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    checkAuthStatus();
    
    // Initialize Stripe
    initializeStripe();
    
    // Load cart items
    loadCartItems();
    
    // Setup form validation
    setupFormValidation();
    
    // Setup payment button
    setupPaymentButton();
});

// Check if user is logged in
function checkAuthStatus() {
    const token = localStorage.getItem('token');
    if (!token) {
        alert('Please login to checkout');
        window.location.href = 'login.html';
        return;
    }
}

// Initialize Stripe
function initializeStripe() {
    // For demo purposes, using test publishable key
    // In production, use your actual Stripe publishable key
    stripe = Stripe('pk_test_your_publishable_key');
    
    // Create card element
    elements = stripe.elements();
    card = elements.create('card', {
        style: {
            base: {
                fontSize: '16px',
                color: '#424770',
                '::placeholder': {
                    color: '#aab7c4',
                },
            },
            invalid: {
                color: '#9e2146',
            },
        },
    });
    
    card.mount('#card-element');
    
    // Handle card errors
    card.addEventListener('change', function(event) {
        const displayError = document.getElementById('card-errors');
        if (event.error) {
            displayError.textContent = event.error.message;
        } else {
            displayError.textContent = '';
        }
    });
}

// Load cart items from localStorage
function loadCartItems() {
    const cart = JSON.parse(localStorage.getItem('gracewell-cart') || '[]');
    const cartContainer = document.getElementById('cartItems');
    const subtotalElement = document.getElementById('subtotal');
    const shippingElement = document.getElementById('shipping');
    const totalElement = document.getElementById('total');
    
    if (cart.length === 0) {
        cartContainer.innerHTML = '<p>Your cart is empty</p>';
        return;
    }
    
    let subtotal = 0;
    cartContainer.innerHTML = cart.map(item => {
        subtotal += item.price;
        return `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <p class="cart-item-category">${item.category}</p>
                    <p class="cart-item-price">$${item.price.toFixed(2)}</p>
                </div>
            </div>
        `;
    }).join('');
    
    // Calculate totals
    const shipping = subtotal > 50 ? 0 : 5.99; // Free shipping over $50
    const total = subtotal + shipping;
    
    subtotalElement.textContent = `$${subtotal.toFixed(2)}`;
    shippingElement.textContent = shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`;
    totalElement.textContent = `$${total.toFixed(2)}`;
    
    // Store order data for payment
    window.orderData = {
        products: cart.map(item => ({
            productId: item.id,
            quantity: 1,
            price: item.price
        })),
        total: total
    };
}

// Setup form validation
function setupFormValidation() {
    const form = document.querySelector('.payment-form');
    const inputs = form.querySelectorAll('input, select');
    const termsCheckbox = document.getElementById('termsAccepted');
    
    inputs.forEach(input => {
        input.addEventListener('input', validateForm);
    });
    
    termsCheckbox.addEventListener('change', validateForm);
}

// Validate form and enable/disable payment button
function validateForm() {
    const form = document.querySelector('.payment-form');
    const inputs = form.querySelectorAll('input[required], select[required]');
    const termsAccepted = document.getElementById('termsAccepted').checked;
    const paymentButton = document.getElementById('payment-button');
    
    let isValid = true;
    
    inputs.forEach(input => {
        if (!input.value.trim()) {
            isValid = false;
        }
    });
    
    if (!termsAccepted) {
        isValid = false;
    }
    
    paymentButton.disabled = !isValid;
}

// Setup payment button
function setupPaymentButton() {
    paymentButton = document.getElementById('payment-button');
    paymentButton.addEventListener('click', handlePayment);
}

// Handle payment submission
async function handlePayment() {
    const buttonText = document.getElementById('button-text');
    const spinner = document.getElementById('spinner');
    
    // Show loading state
    buttonText.style.display = 'none';
    spinner.style.display = 'inline-block';
    paymentButton.disabled = true;
    
    try {
        // Create payment intent
        const response = await fetch('/api/create-payment-intent', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
                amount: window.orderData.total,
                currency: 'usd'
            })
        });
        
        if (!response.ok) {
            throw new Error('Failed to create payment intent');
        }
        
        const data = await response.json();
        clientSecret = data.clientSecret;
        
        // Confirm payment with Stripe
        const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
            payment_method: {
                card: card,
                billing_details: {
                    name: document.getElementById('customerName').value,
                    email: document.getElementById('customerEmail').value,
                    phone: document.getElementById('customerPhone').value,
                    address: {
                        line1: document.getElementById('addressLine1').value,
                        line2: document.getElementById('addressLine2').value,
                        city: document.getElementById('city').value,
                        state: document.getElementById('state').value,
                        postal_code: document.getElementById('zipCode').value,
                        country: document.getElementById('country').value
                    }
                }
            }
        });
        
        if (error) {
            throw new Error(error.message);
        }
        
        // Confirm payment with backend
        const confirmResponse = await fetch('/api/confirm-payment', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
                paymentIntentId: paymentIntent.id,
                orderData: window.orderData
            })
        });
        
        if (!confirmResponse.ok) {
            throw new Error('Failed to confirm payment');
        }
        
        const orderData = await confirmResponse.json();
        
        // Show success modal
        showSuccessModal(orderData.order);
        
        // Clear cart
        localStorage.removeItem('gracewell-cart');
        
    } catch (error) {
        console.error('Payment error:', error);
        showError(error.message);
        
        // Reset button state
        buttonText.style.display = 'inline';
        spinner.style.display = 'none';
        paymentButton.disabled = false;
    }
}

// Show success modal
function showSuccessModal(order) {
    document.getElementById('orderId').textContent = `#${order._id.slice(-6)}`;
    document.getElementById('orderTotal').textContent = `$${order.total.toFixed(2)}`;
    document.getElementById('successModal').style.display = 'block';
}

// Show error message
function showError(message) {
    const errorDiv = document.getElementById('card-errors');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    
    setTimeout(() => {
        errorDiv.style.display = 'none';
    }, 5000);
}

// Test card numbers for development:
// Visa: 4242424242424242
// Mastercard: 5555555555554444
// American Express: 378282246310005
// Any future date for expiry, any 3-digit CVC
