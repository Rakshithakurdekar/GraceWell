const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const helmet = require('helmet');
const xss = require('xss-clean');
const rateLimit = require('express-rate-limit');
const hpp = require('hpp');
const colors = require('colors');
const jwt = require('jsonwebtoken');        // FIX 1: was missing
const bcrypt = require('bcryptjs');         // FIX 1: was missing
// Initialize Stripe only if key is provided and not placeholder
let stripe = null;
if (process.env.STRIPE_SECRET_KEY && process.env.STRIPE_SECRET_KEY !== 'sk_test_your_stripe_key') {
  stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
}
require('dotenv').config({ path: './config/config.env' });

// Route files
const auth = require('./routes/auth');

// Initialize express
const app = express();

// Body parser
app.use(express.json());

// Cookie parser
app.use(cookieParser());

// Sanitize data
app.use(mongoSanitize());

// Set security headers
app.use(helmet({
  contentSecurityPolicy: false
}));

// Prevent XSS attacks
app.use(xss());

// Rate limiting
const limiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: process.env.NODE_ENV === 'production' ? 100 : 1000,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => process.env.NODE_ENV !== 'production' && ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.ip)
});
app.use(limiter);

// Prevent http param pollution
app.use(hpp());

// Enable CORS
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Set static folder
app.use(express.static(path.join(__dirname, 'public')));
app.use('/images', express.static(path.join(__dirname, 'images')));

// Connect to MongoDB
const connectDB = require('./config/db');
connectDB();

// ─── Import Models ───────────────────────────────────────────────────────────
const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');

// ─── Auth Middleware ─────────────────────────────────────────────────────────

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);

  jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

const authenticateAdmin = (req, res, next) => {
  authenticateToken(req, res, () => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    next();
  });
};

// ─── Mount existing route files ──────────────────────────────────────────────

app.use('/api/v1/auth', auth);

const { protect, authorize } = require('./middleware/auth');
app.use('/api/v1/admin',    protect, authorize('admin'), require('./routes/admin'));
app.use('/api/v1/products', require('./routes/products'));
app.use('/api/v1/orders',   protect, require('./routes/orders'));

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    const mongooseState = mongoose.connection.readyState; // 0 = disconnected, 1 = connected
    const up = mongooseState === 1;
    res.json({ mongo: up ? 'up' : 'down', readyState: mongooseState });
  } catch (err) {
    res.status(503).json({ mongo: 'down', error: err.message });
  }
});

// ─── Auth Routes ─────────────────────────────────────────────────────────────

app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ name, email, password: hashedPassword });
    await user.save();

    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// FIX 2: Removed the orphaned dangling try/catch block that caused the SyntaxError.
// Merged into this single clean admin login route.
app.post('/api/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
    const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      const token = jwt.sign(
        { userId: 'admin', email: 'admin@gracewell.com', role: 'admin' },
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: '24h' }
      );

      res.json({
        message: 'Admin login successful',
        token,
        user: { id: 'admin', name: 'Admin', email: 'admin@gracewell.com', role: 'admin' }
      });
    } else {
      res.status(401).json({ message: 'Invalid admin credentials' });
    }
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ message: 'Server error during admin login', error: error.message });
  }
});

// ─── Product Routes ──────────────────────────────────────────────────────────

// FIX 3: Removed duplicate POST /api/products — keeping the detailed one with validation.
app.post('/api/products', authenticateAdmin, async (req, res) => {
  try {
    const { name, price, category, description, image, stock } = req.body;

    if (!name || !price || !category || !description || !image || typeof stock === 'undefined') {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const newProduct = new Product({
      name,
      price:    parseFloat(price),
      category,
      description,
      image,
      stock:    parseInt(stock, 10),
      minStock: 5
    });

    const savedProduct = await newProduct.save();
    res.status(201).json({ message: 'Product created successfully', product: savedProduct });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ message: 'Validation error', errors: messages });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

app.get('/api/products', async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

app.get('/api/products/search', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length === 0) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const searchRegex = new RegExp(q, 'i');
    const products = await Product.find({
      $or: [
        { name: searchRegex },
        { description: searchRegex },
        { category: searchRegex }
      ]
    }).limit(20);

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

app.put('/api/products/:id', authenticateAdmin, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product updated successfully', product });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

app.delete('/api/products/bulk-delete', authenticateAdmin, async (req, res) => {
  try {
    const { productIds } = req.body;
    if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
      return res.status(400).json({ message: 'Product IDs are required' });
    }

    const result = await Product.deleteMany({ _id: { $in: productIds } });
    if (result.deletedCount > 0) {
      res.json({ message: `${result.deletedCount} product(s) deleted successfully` });
    } else {
      res.status(404).json({ message: 'No products found to delete' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

app.put('/api/products/bulk-update-stock', authenticateAdmin, async (req, res) => {
  try {
    const { productIds, stockChange } = req.body;
    if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
      return res.status(400).json({ message: 'Product IDs are required' });
    }
    if (typeof stockChange !== 'number') {
      return res.status(400).json({ message: 'Stock change must be a number' });
    }

    const result = await Product.updateMany(
      { _id: { $in: productIds } },
      { $inc: { stock: stockChange } }
    );

    if (result.modifiedCount > 0) {
      res.json({ message: `Stock updated for ${result.modifiedCount} product(s)` });
    } else {
      res.status(404).json({ message: 'No products found to update' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

app.delete('/api/products/:id', authenticateAdmin, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ─── Order Routes ────────────────────────────────────────────────────────────

app.get('/api/orders', authenticateAdmin, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('userId', 'name email')
      .populate('products.productId', 'name');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

app.post('/api/orders', authenticateToken, async (req, res) => {
  try {
    const { products } = req.body;
    let total = 0;

    for (let item of products) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ message: `Product ${item.productId} not found` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for ${product.name}` });
      }
      total += product.price * item.quantity;
      await Product.findByIdAndUpdate(item.productId, { $inc: { stock: -item.quantity } });
    }

    const order = new Order({
      userId: req.user.userId,
      products: products.map(item => ({
        productId: item.productId,
        quantity:  item.quantity,
        price:     item.price
      })),
      total
    });

    await order.save();
    res.status(201).json({ message: 'Order created successfully', order });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

app.put('/api/orders/:id/status', authenticateAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ message: 'Order status updated', order });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ─── User Routes ─────────────────────────────────────────────────────────────

app.get('/api/users', authenticateAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ─── Dashboard Stats ─────────────────────────────────────────────────────────

app.get('/api/dashboard/stats', authenticateAdmin, async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();
    const totalOrders   = await Order.countDocuments();
    const totalUsers    = await User.countDocuments();
    const totalRevenue  = await Order.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);
    const lowStockProducts = await Product.find({
      $expr: { $lte: ['$stock', '$minStock'] }
    }).select('name stock minStock').limit(5);

    res.json({
      totalProducts,
      totalOrders,
      totalUsers,
      totalRevenue: totalRevenue[0]?.total || 0,
      lowStockProducts
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ─── Payment Routes ──────────────────────────────────────────────────────────

app.post('/api/create-payment-intent', authenticateToken, async (req, res) => {
  try {
    if (!stripe) {
      return res.status(500).json({ message: 'Payment system not configured' });
    }

    const { amount, currency = 'usd' } = req.body;

    const paymentIntent = await stripe.paymentIntents.create({
      amount:   Math.round(amount * 100),
      currency,
      metadata: { userId: req.user.userId }
    });

    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    console.error('Payment intent error:', error);
    res.status(500).json({ message: 'Payment processing failed', error: error.message });
  }
});

app.post('/api/confirm-payment', authenticateToken, async (req, res) => {
  try {
    if (!stripe) {
      return res.status(500).json({ message: 'Payment system not configured' });
    }

    const { paymentIntentId, orderData } = req.body;
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status === 'succeeded') {
      const order = new Order({
        userId:          req.user.userId,
        products:        orderData.products,
        total:           orderData.total,
        status:          'paid',
        paymentIntentId: paymentIntentId
      });
      await order.save();

      for (let item of orderData.products) {
        await Product.findByIdAndUpdate(item.productId, { $inc: { stock: -item.quantity } });
      }

      res.json({ message: 'Payment successful and order created', order });
    } else {
      res.status(400).json({ message: 'Payment not completed' });
    }
  } catch (error) {
    console.error('Payment confirmation error:', error);
    res.status(500).json({ message: 'Payment confirmation failed', error: error.message });
  }
});

// Stripe webhook endpoint (optional but recommended)
// Use the raw body to verify the signature if STRIPE_WEBHOOK_SECRET is set
app.post('/api/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  if (!stripe) {
    console.warn('Webhook received but Stripe is not configured');
    return res.status(200).send('no-stripe');
  }

  const sig = req.headers['stripe-signature'];
  let event;

  try {
    if (process.env.STRIPE_WEBHOOK_SECRET) {
      event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } else {
      // No webhook secret configured — parse body directly (less secure)
      event = req.body;
    }
  } catch (err) {
    console.error('Webhook signature verification failed.', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  switch (event.type) {
    case 'payment_intent.succeeded': {
      const paymentIntent = event.data.object;
      console.log('PaymentIntent was successful:', paymentIntent.id);

      // If you passed an orderId in metadata when creating the PaymentIntent, update order status
      try {
        const orderId = paymentIntent.metadata?.orderId;
        if (orderId) {
          const order = await Order.findById(orderId);
          if (order) {
            order.status = 'paid';
            order.paymentIntentId = paymentIntent.id;
            await order.save();

            // decrement stock
            for (let item of order.products) {
              await Product.findByIdAndUpdate(item.productId, { $inc: { stock: -item.quantity } });
            }
          }
        }
      } catch (err) {
        console.error('Error updating order after webhook:', err.message);
      }
      break;
    }
    case 'payment_intent.payment_failed':
      console.log('Payment failed:', event.data.object.id);
      break;
    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  res.json({ received: true });
});

// ─── Legacy Routes ───────────────────────────────────────────────────────────

app.get('/products', async (req, res) => {
  const products = await Product.find();
  res.json(products);
});

app.post('/products', async (req, res) => {
  const product = new Product(req.body);
  await product.save();
  res.json({ message: 'Product added successfully!' });
});

// ─── Error Handler ───────────────────────────────────────────────────────────

const errorHandler = require('./middleware/error');
app.use(errorHandler);

// ─── Start Server ────────────────────────────────────────────────────────────

// FIX 4: Removed duplicate app.listen — only one here at the bottom.
const PORT = process.env.PORT || 5000;
const server = app.listen(
  PORT,
  () => console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`.yellow.bold)
);

process.on('unhandledRejection', (err) => {
  console.log(`Error: ${err.message}`.red);
  server.close(() => process.exit(1));
});