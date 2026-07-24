# GraceWell™ Senior Wellness Store

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D14.0.0-green.svg)
![License](https://img.shields.io/badge/license-Educational%20%2F%20Demonstration-orange.svg)

GraceWell is a full-stack e-commerce platform tailored for senior wellness products. It combines a Node.js/Express backend with a React frontend to support browsing products, account registration, checkout, and order management.

## 🌟 Features

### Core Functionality
- 🛍️ **Responsive storefront** for browsing wellness products
- 🔐 **User authentication** with JWT-based protected routes
- 🛒 **Shopping cart** with real-time updates
- 💳 **Checkout flow** with Stripe payment integration
- 📦 **Order confirmation** and tracking experience
- 👤 **Admin panel** for product and order management
- ❤️ **Wishlist system** to save favorite products
- 🔍 **Product search** and filtering capabilities

### Security & Performance
- 🛡️ **Helmet** for security headers
- 🌐 **CORS** enabled for cross-origin requests
- ⚡ **Rate limiting** to prevent abuse
- 🔒 **XSS protection** and input sanitization
- 🧹 **MongoDB injection** protection
- 📊 **MongoDB sanitization** for NoSQL injection prevention

### User Experience
- 📱 **Mobile-responsive** design optimized for seniors
- 🎨 **Warm color palette** with high contrast
- 🔤 **Large, readable fonts** and buttons (48px+)
- ♿ **Accessibility-focused** UI components
- 🔄 **Real-time cart** and wishlist updates

## 🛠️ Tech Stack

### Frontend
- **React 19.1.1** - UI framework
- **React Router 7.14.0** - Client-side routing
- **Tailwind CSS 4.2.2** - Utility-first styling
- **Axios 1.14.0** - HTTP client
- **React Icons 5.7.0** - Icon library

### Backend
- **Node.js >=14.0.0** - JavaScript runtime
- **Express 4.21.2** - Web framework
- **MongoDB 7.8.10** - NoSQL database
- **Mongoose 7.8.10** - ODM for MongoDB
- **JWT 9.0.2** - Authentication tokens
- **bcryptjs 2.4.3** - Password hashing
- **Stripe 18.4.0** - Payment processing

### Security & Middleware
- **Helmet 7.1.0** - Security headers
- **CORS 2.8.5** - Cross-origin resource sharing
- **express-rate-limit 8.3.2** - Rate limiting
- **express-mongo-sanitize 2.2.0** - NoSQL injection protection
- **xss-clean 0.1.1** - XSS protection
- **hpp 0.2.3** - HTTP parameter pollution protection

## 📁 Project Structure

```text
.
├── server.js                 # Main Express server entry point
├── package.json              # Backend dependencies and scripts
├── .env                      # Environment variables (not committed)
├── .env.example              # Example environment file
├── .gitignore                # Git ignore rules
│
├── config/                   # Configuration files
│   ├── config.env           # Environment configuration
│   └── db.js                # MongoDB connection setup
│
├── controllers/              # Request handlers & business logic
│   └── auth.js              # Authentication controller
│
├── middleware/               # Express middleware
│   ├── auth.js              # JWT authentication middleware
│   ├── async.js             # Async error handler
│   └── error.js             # Global error handler
│
├── models/                   # MongoDB schemas
│   ├── User.js              # User schema & methods
│   ├── Product.js           # Product schema
│   └── Order.js             # Order schema
│
├── routes/                   # API route definitions
│   ├── auth.js              # Authentication routes
│   ├── products.js          # Product routes
│   ├── orders.js            # Order routes
│   └── admin.js             # Admin routes
│
├── utils/                    # Utility functions & seed scripts
│   ├── seedAdmin.js         # Admin user seed script
│   ├── seedProducts.js      # Product seed script
│   └── errorResponse.js     # Error response helper
│
├── public/                   # Static assets
│   ├── index.html           # Landing page
│   └── ...                  # Other static files
│
├── images/                   # Project images
│   └── ...                  # Product and UI images
│
├── gracewell-frontend/       # React frontend application
│   ├── src/
│   │   ├── App.js          # Main React component
│   │   ├── index.js        # React entry point
│   │   └── ...             # Other React components
│   ├── public/              # Frontend static assets
│   ├── package.json         # Frontend dependencies
│   └── tailwind.config.js   # Tailwind configuration
│
├── README.md                 # This file
├── QUICKSTART.md            # Quick start guide
├── SETUP_GUIDE.md           # Detailed setup instructions
└── IMPLEMENTATION_GUIDE.md  # Implementation details
```

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** >= 14.0.0 - [Download](https://nodejs.org/)
- **npm** (comes with Node.js)
- **MongoDB** - Either:
  - Local MongoDB instance running on port 27017, OR
  - MongoDB Atlas cloud account - [Sign up](https://www.mongodb.com/cloud/atlas)
- **Git** (optional, for cloning the repository)

### Optional for Payments
- **Stripe Account** - For payment processing [Sign up](https://stripe.com)

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd "Grace well e-commerce"
```

### 2. Install Backend Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy the example environment file:

```bash
copy .env.example .env
```

Or for Windows:
```bash
copy env.example config\config.env
```

Update the values in `.env` or `config/config.env`:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# JWT Configuration
JWT_SECRET=your_secure_jwt_secret_key_here
JWT_EXPIRE=30d
JWT_COOKIE_EXPIRE=30

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/gracewellecommerce
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/gracewellecommerce

# Frontend URL
FRONTEND_URL=http://localhost:3000

# Admin Credentials
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_secure_password

# Stripe Configuration (optional)
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLIC_KEY=pk_test_your_stripe_public_key
```

### 4. Seed the Database

Create admin user and sample products:

```bash
npm run seed:admin
npm run seed:products
```

### 5. Start the Backend Server

**Development mode** (with auto-reload):
```bash
npm run dev
```

**Production mode**:
```bash
npm start
```

The backend will run at http://localhost:5000

## 🎨 Frontend Setup

The React frontend is located in the `gracewell-frontend/` directory.

### 1. Install Frontend Dependencies

```bash
cd gracewell-frontend
npm install
```

### 2. Start the Frontend Development Server

```bash
npm start
```

The frontend will run at http://localhost:3000

### 3. Build for Production

```bash
npm run build
```

This creates an optimized production build in the `build/` directory.

## 🔌 API Overview

### Authentication Routes
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user (returns JWT token)
- `GET /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current logged-in user
- `PUT /api/auth/updatedetails` - Update user details
- `PUT /api/auth/updatepassword` - Update user password

### Product Routes
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create new product (admin)
- `PUT /api/products/:id` - Update product (admin)
- `DELETE /api/products/:id` - Delete product (admin)
- `GET /api/products/search?q=query` - Search products

### Order Routes
- `POST /api/orders` - Create new order
- `GET /api/orders` - Get all orders for logged-in user
- `GET /api/orders/:id` - Get single order
- `PUT /api/orders/:id` - Update order status (admin)

### Admin Routes
- `GET /api/admin/users` - Get all users
- `GET /api/admin/orders` - Get all orders
- `PUT /api/admin/orders/:id` - Update order status

### Response Format

All API responses follow this format:

**Success Response:**
```json
{
  "success": true,
  "data": { ... }
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Error message"
}
```

## 📝 Important Notes

### Environment Configuration
- The backend uses environment configuration from `config/config.env` or `.env`
- Never commit `.env` files to version control
- Use strong, random values for `JWT_SECRET` in production

### Database
- If MongoDB is not available, the server will fail to connect
- The seed scripts create sample data for testing
- Data persists across server restarts

### Payments
- Stripe integration is ready but requires valid API keys
- Test mode uses card number: `4111 1111 1111 1111`
- Any future expiry date and 3-digit CVC work in test mode

### Security
- All protected routes require JWT token in Authorization header
- Rate limiting is enabled to prevent abuse
- Input sanitization prevents NoSQL and XSS attacks

### Development
- Use `npm run dev` for development with auto-reload
- Frontend runs on port 3000, backend on port 5000
- CORS is configured to allow requests from the frontend

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process (Windows)
taskkill /PID <PROCESS_ID> /F

# Or change PORT in .env file
PORT=5001
```

### MongoDB Connection Error
- Verify MongoDB is running: `mongod` (local) or check Atlas status
- Check `MONGODB_URI` in `.env` is correct
- For Atlas, ensure your IP is whitelisted in Network Access
- Check database user credentials

### CORS Errors
- Verify `FRONTEND_URL` in `.env` matches your frontend URL
- Ensure both backend and frontend are running
- Check browser console for specific CORS error messages

### Authentication Issues
- Clear browser localStorage and cookies
- Verify `JWT_SECRET` is set in `.env`
- Check token expiration time (`JWT_EXPIRE`)
- Ensure token is being sent in Authorization header

### Products Not Loading
```bash
# Reseed products
npm run seed:products
```

### Frontend Build Errors
```bash
# Clear node_modules and reinstall
cd gracewell-frontend
rm -rf node_modules package-lock.json
npm install
```

## 📚 Additional Documentation

- **[QUICKSTART.md](QUICKSTART.md)** - Quick start guide with testing steps
- **[SETUP_GUIDE.md](SETUP_GUIDE.md)** - Detailed setup instructions
- **[IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md)** - Implementation details

## 🤝 Contributing

This is an educational project. Contributions are welcome!

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is for educational and demonstration purposes.

## 👥 Authors

- **Your Name** - Initial work

## 🙏 Acknowledgments

- React community for excellent documentation
- MongoDB for the powerful database
- Stripe for payment processing
- Tailwind CSS for the utility-first framework

---

**Built with ❤️ for senior wellness**
#   G r a c e W e l l  
 