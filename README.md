# 🌿 GraceWell – Senior Wellness E-Commerce Platform

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Backend-green?logo=node.js)
![MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248?logo=mongodb)
![License](https://img.shields.io/badge/License-Educational-orange)

**GraceWell** is a full-stack e-commerce platform designed to make online shopping easier, safer, and more accessible for senior citizens. It provides a user-friendly shopping experience with accessible interfaces, secure authentication, product browsing, wishlist management, and online payment integration.

---

## 📌 Project Overview

GraceWell aims to simplify online shopping for senior citizens through an accessible and responsive interface.

The platform allows users to explore wellness products, manage shopping carts, place orders, track purchases, and save their favorite products. Administrators can manage products and monitor customer orders through an admin panel.

## ✨ Key Features

### 🛍️ Shopping Experience
- Browse and explore senior wellness products.
- Search and filter products.
- Add products to the shopping cart.
- Save favorite products using the wishlist.
- Responsive design for desktop and mobile devices.

### 🔐 Authentication & Security
- User registration and login.
- JWT-based authentication.
- Password hashing using bcryptjs.
- Protected routes and authorization.
- Input validation and sanitization.
- Security headers and API rate limiting.

### 💳 Order & Payment Management
- Smooth checkout experience.
- Stripe payment integration.
- Order placement and confirmation.
- Order history and tracking.
- Admin order management.

### 👨‍💼 Admin Dashboard
- Manage products.
- View and manage customer orders.
- Update order status.
- Manage store information.

### ♿ Accessibility
- Large, readable fonts.
- Easy-to-use buttons and navigation.
- High-contrast interface.
- Senior-friendly responsive design.
- Accessible user interface components.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React 19, React Router |
| Styling | Tailwind CSS 4 |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JWT, bcryptjs |
| Payment Gateway | Stripe |
| API Communication | Axios, REST APIs |
| Security | Helmet, CORS, express-rate-limit |
| Version Control | Git, GitHub |

---

## 🏗️ System Architecture

The application follows a client-server architecture.

```text
        USER
          |
          v
   React Frontend
          |
          v
    Axios / REST API
          |
          v
   Node.js + Express
          |
     -------------
     |     |     |
     v     v     v
    JWT  Business Stripe
   Auth   Logic   Payment
          |
          v
       Mongoose
          |
          v
       MongoDB
```

---

## 📂 Project Structure

```text
GraceWell/
│
├── config/
│   ├── config.env
│   └── db.js
│
├── controllers/
│   └── auth.js
│
├── middleware/
│   ├── auth.js
│   ├── async.js
│   └── error.js
│
├── models/
│   ├── User.js
│   ├── Product.js
│   └── Order.js
│
├── routes/
│   ├── auth.js
│   ├── products.js
│   ├── orders.js
│   └── admin.js
│
├── utils/
│   ├── seedAdmin.js
│   ├── seedProducts.js
│   └── errorResponse.js
│
├── gracewell-frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── server.js
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

---

## ⚙️ Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js (version 14 or above)
- npm
- MongoDB or MongoDB Atlas
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd "Grace well e-commerce"
```

### 2. Install Backend Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the backend root directory.

```env
PORT=5000
NODE_ENV=development

JWT_SECRET=your_jwt_secret
JWT_EXPIRE=30d

MONGODB_URI=your_mongodb_connection_string

FRONTEND_URL=http://localhost:3000

ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_secure_password

STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_PUBLIC_KEY=your_stripe_public_key
```

**Important:** Never upload your actual `.env` file, database credentials, JWT secrets, or Stripe secret keys to GitHub.

### 4. Seed Sample Data

```bash
npm run seed:admin
npm run seed:products
```

### 5. Start Backend Server

```bash
npm run dev
```

Backend URL:

`http://localhost:5000`

### 6. Start Frontend

Open another terminal:

```bash
cd gracewell-frontend
npm install
npm start
```

Frontend URL:

`http://localhost:3000`

---

## 🔌 API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | User login |
| GET | `/api/auth/logout` | User logout |
| GET | `/api/auth/me` | Get logged-in user |
| PUT | `/api/auth/updatedetails` | Update user details |
| PUT | `/api/auth/updatepassword` | Change password |

### Products

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | Get all products |
| GET | `/api/products/:id` | Get product details |
| POST | `/api/products` | Add a product (admin) |
| PUT | `/api/products/:id` | Update a product (admin) |
| DELETE | `/api/products/:id` | Delete a product (admin) |

### Orders

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/orders` | Create an order |
| GET | `/api/orders` | Get user orders |
| GET | `/api/orders/:id` | Get order details |
| PUT | `/api/orders/:id` | Update order status |

---

## 🔒 Security Implementation

The application incorporates several security measures:

- JWT for authentication.
- bcryptjs for password hashing.
- Helmet for HTTP security headers.
- CORS for cross-origin access control.
- Express Rate Limit for limiting repeated requests.
- XSS protection and input sanitization.
- MongoDB query sanitization.
- HTTP Parameter Pollution protection.

---

## 🚀 Future Enhancements

- AI-powered personalized product recommendations.
- Voice-assisted shopping for senior citizens.
- Multilingual interface.
- Improved accessibility features.
- Advanced analytics dashboard.
- Email and SMS order notifications.

---

## 🎯 Learning Outcomes

Through this project, the following full-stack development concepts are demonstrated:

- Building responsive interfaces using React.
- Developing RESTful APIs using Node.js and Express.
- Designing database schemas using MongoDB and Mongoose.
- Implementing JWT authentication.
- Integrating third-party payment gateways.
- Applying backend security practices.
- Managing application code using Git and GitHub.

---

## 👩‍💻 Author

**Rakshitha Kurdekar**

- GitHub: [Rakshithakurdekar](https://github.com/Rakshithakurdekar)
- LinkedIn: [Rakshitha Kurdekar](https://www.linkedin.com/in/rakshitha-kurdekar/)

---

## 📄 License

This project is developed for educational and demonstration purposes.

---

⭐ If you find this project interesting, consider giving the repository a star!

**Built with ❤️ to make senior wellness shopping simpler and more accessible.**
