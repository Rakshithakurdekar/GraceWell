// GraceWell Login Page

const API_BASE = 'http://127.0.0.1:5000';

document.addEventListener('DOMContentLoaded', function () {

    // If already logged in, redirect away from login page
    const token = localStorage.getItem('token');
    const userData = JSON.parse(localStorage.getItem('userData') || '{}');
    if (token && userData.name) {
        window.location.href = userData.role === 'admin' ? '/admin.html' : '/index.html';
        return;
    }

    // Tab switching (User / Admin)
    const tabBtns = document.querySelectorAll('.tab-btn');
    const loginForms = document.querySelectorAll('.login-form');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            const tab = this.dataset.tab;
            tabBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            loginForms.forEach(form => {
                form.classList.remove('active');
                if (form.id === `${tab}LoginForm`) form.classList.add('active');
            });
        });
    });

    // Toggle between login and register
    const showRegisterBtn = document.getElementById('showRegister');
    const showLoginBtn = document.getElementById('showLogin');
    const userLoginForm = document.getElementById('userLoginForm');
    const registerForm = document.getElementById('registerForm');

    if (showRegisterBtn) {
        showRegisterBtn.addEventListener('click', function (e) {
            e.preventDefault();
            userLoginForm.classList.remove('active');
            registerForm.classList.add('active');
        });
    }

    if (showLoginBtn) {
        showLoginBtn.addEventListener('click', function (e) {
            e.preventDefault();
            registerForm.classList.remove('active');
            userLoginForm.classList.add('active');
        });
    }

    // ── Register ──────────────────────────────────────────────────────────────

    const registerFormElement = document.getElementById('registerForm');
    if (registerFormElement) {
        registerFormElement.addEventListener('submit', async function (e) {
            e.preventDefault();

            const name = document.getElementById('regName').value.trim();
            const email = document.getElementById('regEmail').value.trim();
            const password = document.getElementById('regPassword').value;
            const confirmPassword = document.getElementById('regConfirmPassword').value;

            if (!name || !email || !password) {
                showNotification('Please fill in all fields', 'error');
                return;
            }

            if (password !== confirmPassword) {
                showNotification('Passwords do not match', 'error');
                return;
            }

            if (password.length < 6) {
                showNotification('Password must be at least 6 characters', 'error');
                return;
            }

            const submitBtn = registerFormElement.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Creating account...';
            }

            try {
                const response = await fetch(`${API_BASE}/api/v1/auth/register`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, password })
                });

                const data = await response.json();

                if (response.ok && data.token) {
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('userData', JSON.stringify(data.user));
                    showNotification('Account created! Redirecting...', 'success');
                    setTimeout(() => window.location.href = '/index.html', 1500);
                } else {
                    showNotification(data.error || data.message || 'Registration failed', 'error');
                }
            } catch (error) {
                console.error('Register error:', error);
                showNotification('Cannot connect to server. Make sure the backend is running.', 'error');
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Create Account';
                }
            }
        });
    }

    // ── User Login ────────────────────────────────────────────────────────────

    const userLoginFormElement = document.getElementById('userLoginForm');
    if (userLoginFormElement) {
        userLoginFormElement.addEventListener('submit', async function (e) {
            e.preventDefault();

            const email = document.getElementById('userEmail').value.trim();
            const password = document.getElementById('userPassword').value;

            if (!email || !password) {
                showNotification('Please enter email and password', 'error');
                return;
            }

            const submitBtn = userLoginFormElement.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Logging in...';
            }

            try {
                const response = await fetch(`${API_BASE}/api/v1/auth/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });

                const data = await response.json();

                if (response.ok && data.token) {
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('userData', JSON.stringify(data.user));
                    showNotification('Login successful! Redirecting...', 'success');
                    setTimeout(() => {
                        window.location.href = data.user.role === 'admin' ? '/admin.html' : '/index.html';
                    }, 1000);
                } else {
                    showNotification(data.error || data.message || 'Invalid credentials', 'error');
                }
            } catch (error) {
                console.error('Login error:', error);
                showNotification('Cannot connect to server. Make sure the backend is running.', 'error');
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Login';
                }
            }
        });
    }

    // ── Admin Login ───────────────────────────────────────────────────────────

    const adminLoginFormElement = document.getElementById('adminLoginForm');
    if (adminLoginFormElement) {
        adminLoginFormElement.addEventListener('submit', async function (e) {
            e.preventDefault();

            const username = document.getElementById('adminUsername').value.trim();
            const password = document.getElementById('adminPassword').value;

            if (!username || !password) {
                showNotification('Please enter username and password', 'error');
                return;
            }

            const submitBtn = adminLoginFormElement.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Logging in...';
            }

            try {
                const response = await fetch(`${API_BASE}/api/admin/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, password })
                });

                const data = await response.json();

                if (response.ok && data.token) {
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('userData', JSON.stringify(data.user));
                    showNotification('Admin login successful! Redirecting...', 'success');
                    setTimeout(() => window.location.href = '/admin.html', 1000);
                } else {
                    showNotification(data.message || 'Invalid admin credentials', 'error');
                }
            } catch (error) {
                console.error('Admin login error:', error);
                showNotification('Cannot connect to server. Make sure the backend is running.', 'error');
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Admin Login';
                }
            }
        });
    }
});

// ── Notification ──────────────────────────────────────────────────────────────

function showNotification(message, type = 'info') {
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();

    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;

    if (type === 'success') notification.style.background = '#4CAF50';
    else if (type === 'error') notification.style.background = '#f44336';
    else notification.style.background = '#7c3aed';

    notification.style.cssText += `;
        position: fixed;
        top: 20px;
        right: 20px;
        color: white;
        padding: 14px 20px;
        border-radius: 8px;
        z-index: 9999;
        font-size: 14px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        opacity: 0;
        transition: opacity 0.3s;
    `;

    document.body.appendChild(notification);
    setTimeout(() => notification.style.opacity = '1', 100);
    setTimeout(() => {
        notification.style.opacity = '0';
        setTimeout(() => {
            if (document.body.contains(notification)) document.body.removeChild(notification);
        }, 300);
    }, 3500);
}