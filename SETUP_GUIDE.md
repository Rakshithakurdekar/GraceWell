# Grace Well E-commerce - Project Setup & Guide

A modern e-commerce platform designed specifically for senior wellness products.

---

## 📋 Prerequisites

Before running this project, ensure you have:

- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js)
- **MongoDB** Account:
  - MongoDB Atlas (Cloud) - recommended for easy setup
  - OR Local MongoDB instance installed
- **Stripe Account** - for payment processing
- **Git** (optional, for version control)

---

## 🚀 Installation & Setup

### Step 1: Install Dependencies

```bash
npm install
```

This installs all backend dependencies listed in `package.json`.

### Step 2: Configure Environment Variables

1. Copy the example environment file:

   ```bash
   copy .env.example .env
   ```

   Or manually create a `.env` file in the root directory.

2. Edit the `.env` file with your actual values:

   ```
   # Server Configuration
   PORT=5000
   NODE_ENV=development

   # JWT Configuration
   JWT_SECRET=your_jwt_secret_key_here
   JWT_EXPIRE=30d
   JWT_COOKIE_EXPIRE=30

   # MongoDB Configuration
   MONGODB_URI=your_mongodb_connection_string

   # Frontend URL
   FRONTEND_URL=http://localhost:3000

   # Admin Credentials
   ADMIN_EMAIL=admin@example.com
   ADMIN_PASSWORD=your_secure_password

   # Stripe Configuration
   STRIPE_API_KEY=your_stripe_api_key
   STRIPE_PUBLIC_KEY=your_stripe_public_key
   ```

### Step 3: Set Up MongoDB

**Option A: MongoDB Atlas (Cloud)**

- Create account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- Create a new cluster
- Get your connection string
- Update `MONGODB_URI` in `.env`

**Option B: Local MongoDB**

- Install MongoDB on your system
- Start MongoDB service
- Use connection string: `mongodb://localhost:27017/gracewellecommerce`

### Step 4: Seed Admin User (Optional)

Create an initial admin user:

```bash
npm run seed:admin
```

---

## 🎯 Running the Project

### Development Mode (with auto-reload)

```bash
npm run dev
```

- Server runs on: `http://localhost:5000`
- Auto-reloads on file changes (using nodemon)

### Production Mode

```bash
npm start
```

- Server runs on the port specified in `.env` (default: 5000)

### Frontend Setup

The frontend is a React app located in `gracewell-frontend/`

```bash
cd gracewell-frontend
npm install
npm start
```

- Frontend runs on: `http://localhost:3000`

---

## 📁 Project Structure

```
grace-well-ecommerce/
│
├── config/                 # Configuration files
│   ├── config.env         # Environment variables
│   └── db.js              # Database connection setup
│
├── controllers/            # Business logic
│   └── auth.js            # Authentication controllers
│
├── middleware/             # Express middleware
│   ├── auth.js            # JWT authentication
│   ├── async.js           # Async error handling
│   └── error.js           # Custom error handling
│
├── models/                 # MongoDB models (Schemas)
│   ├── User.js            # User schema
│   └── Order.js           # Order schema
│
├── routes/                 # API routes
│   └── auth.js            # Auth endpoints
│
├── utils/                  # Utility functions
│   ├── errorResponse.js   # Error response helper
│   └── seedAdmin.js       # Admin seed script
│
├── gracewell-frontend/     # React frontend
│   ├── public/
│   └── src/
│       ├── App.js         # Main React component
│       └── index.js       # React entry point
│
├── images/                 # Static images
├── server.js              # Main server entry point
├── package.json           # Project dependencies
├── .env                   # Environment variables (keep secret!)
├── .env.example           # Example environment file
└── README.md              # Project overview
```

---

## 🔐 How It Works

### Architecture Overview

```
Frontend (React)           Backend (Express.js)        Database (MongoDB)
   ↓                            ↓                            ↓
localhost:3000    ←→    localhost:5000         ←→     Cloud/Local
 (Browser)         HTTP/CORS   (Node.js)      Queries   (Data)
```

### Key Components

#### 1. **Server (server.js)**

- Express.js application entry point
- Handles HTTP requests/responses
- Applies security middleware:
  - Helmet (security headers)
  - CORS (cross-origin requests)
  - Rate limiting (DDoS protection)
  - XSS protection
  - MongoDB sanitization

#### 2. **Routes (routes/auth.js)**

- `/api/auth/login` - User login
- `/api/auth/register` - User registration
- `/api/auth/logout` - User logout
- Protected routes for authenticated users

#### 3. **Controllers (controllers/auth.js)**

- Business logic for authentication
- Password hashing with bcryptjs
- JWT token generation & validation

#### 4. **Models (models/)**

- **User.js** - User data schema (email, password, role, etc.)
- **Order.js** - Order data schema (items, total, status, etc.)

#### 5. **Middleware (middleware/)**

- **auth.js** - Verifies JWT tokens, protects routes
- **async.js** - Handles async errors gracefully
- **error.js** - Global error handler

#### 6. **Frontend (gracewell-frontend/)**

- React application
- Components for products, checkout, login
- API calls to backend

---

## 📝 Available Commands

| Command              | Purpose                                   |
| -------------------- | ----------------------------------------- |
| `npm install`        | Install all dependencies                  |
| `npm start`          | Start production server                   |
| `npm run dev`        | Start development server with auto-reload |
| `npm run seed:admin` | Create initial admin user                 |

---

## 🔑 Key Technologies

| Technology     | Purpose                 |
| -------------- | ----------------------- |
| **Express.js** | Backend framework       |
| **MongoDB**    | NoSQL database          |
| **Mongoose**   | MongoDB object modeling |
| **JWT**        | Secure authentication   |
| **bcryptjs**   | Password hashing        |
| **Stripe**     | Payment processing      |
| **Helmet**     | Security headers        |
| **CORS**       | Cross-origin requests   |
| **React**      | Frontend framework      |

---

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Change PORT in .env file
PORT=5001  # Try a different port
```

### MongoDB Connection Error

- Verify `MONGODB_URI` is correct in `.env`
- Check MongoDB Atlas network access settings
- Ensure your IP is whitelisted in MongoDB Atlas

### CORS Errors

- Verify `FRONTEND_URL` is set correctly in `.env`
- Make sure frontend is running on correct port

### JWT Errors

- Ensure `JWT_SECRET` is set in `.env`
- Check token expiration time (`JWT_EXPIRE`)

---

## 🔒 Environment Variables Checklist

- [ ] `PORT` - Server port
- [ ] `NODE_ENV` - development or production
- [ ] `JWT_SECRET` - Secret key for JWT tokens
- [ ] `MONGODB_URI` - MongoDB connection string
- [ ] `ADMIN_EMAIL` - Initial admin email
- [ ] `ADMIN_PASSWORD` - Initial admin password
- [ ] `STRIPE_API_KEY` - Stripe secret key
- [ ] `FRONTEND_URL` - Frontend URL (for CORS)

---

## 📚 Next Steps

1. ✅ Install dependencies
2. ✅ Configure `.env` file
3. ✅ Start MongoDB
4. ✅ Run `npm run dev` (backend)
5. ✅ Run `npm start` in gracewell-frontend/
6. ✅ Open `http://localhost:3000` in browser

---

## 📞 Support

For issues or questions:

1. Check the README.md
2. Review error messages in terminal
3. Check MongoDB connection
4. Verify all environment variables are set

---

**Created**: April 5, 2026  
**Project**: GraceWell E-commerce Platform  
**Status**: Ready for Development
