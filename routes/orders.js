const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const ErrorResponse = require('../utils/errorResponse');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication (protect is applied in server.js)

// @route   GET /api/v1/orders
// @desc    Get orders - admin gets all, user gets their own
// @access  Private
router.get('/', async (req, res, next) => {
  try {
    let orders;

    if (req.user.role === 'admin') {
      orders = await Order.find()
        .populate('user', 'name email')
        .populate('products.product', 'name image price')
        .sort({ createdAt: -1 });
    } else {
      orders = await Order.find({ user: req.user.id })
        .populate('products.product', 'name image price')
        .sort({ createdAt: -1 });
    }

    res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (err) {
    next(err);
  }
});

// @route   GET /api/v1/orders/:id
// @access  Private
router.get('/:id', async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email')
      .populate('products.product', 'name image price');

    if (!order) return next(new ErrorResponse('Order not found', 404));

    // Users can only see their own orders
    if (order.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new ErrorResponse('Not authorized to view this order', 403));
    }

    res.status(200).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
});

// @route   POST /api/v1/orders
// @access  Private
router.post('/', async (req, res, next) => {
  try {
    const { products, shippingAddress } = req.body;

    if (!products || products.length === 0) {
      return next(new ErrorResponse('No products in order', 400));
    }

    let total = 0;
    const orderProducts = [];

    for (let item of products) {
      const product = await Product.findById(item.product);

      if (!product) {
        return next(new ErrorResponse(`Product ${item.product} not found`, 404));
      }
      if (product.stock < item.quantity) {
        return next(new ErrorResponse(`Insufficient stock for ${product.name}`, 400));
      }

      total += product.price * item.quantity;
      orderProducts.push({
        product:  product._id,
        quantity: item.quantity,
        price:    product.price
      });

      // Deduct stock
      await Product.findByIdAndUpdate(product._id, {
        $inc: { stock: -item.quantity }
      });
    }

    const order = await Order.create({
      user:            req.user.id,
      products:        orderProducts,
      total,
      shippingAddress: shippingAddress || {}
    });

    res.status(201).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
});

// @route   PUT /api/v1/orders/:id/status
// @access  Private/Admin
router.put('/:id/status', authorize('admin'), async (req, res, next) => {
  try {
    const { status } = req.body;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!order) return next(new ErrorResponse('Order not found', 404));

    res.status(200).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
});

// @route   PUT /api/v1/orders/:id/pay
// @access  Private
router.put('/:id/pay', async (req, res, next) => {
  try {
    const { paymentIntentId } = req.body;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { paymentStatus: 'paid', status: 'paid', paymentIntentId },
      { new: true }
    );

    if (!order) return next(new ErrorResponse('Order not found', 404));

    res.status(200).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
