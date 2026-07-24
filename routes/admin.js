const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const ErrorResponse = require('../utils/errorResponse');

// All routes here are already protected by protect + authorize('admin') in server.js

// @route   GET /api/v1/admin/dashboard
// @desc    Dashboard stats
router.get('/dashboard', async (req, res, next) => {
  try {
    const [totalProducts, totalOrders, totalUsers, revenueData, lowStockProducts] =
      await Promise.all([
        Product.countDocuments(),
        Order.countDocuments(),
        User.countDocuments(),
        Order.aggregate([
          { $match: { status: 'paid' } },
          { $group: { _id: null, total: { $sum: '$total' } } }
        ]),
        Product.find({ $expr: { $lte: ['$stock', '$minStock'] } })
          .select('name stock minStock')
          .limit(5)
      ]);

    res.status(200).json({
      success: true,
      data: {
        totalProducts,
        totalOrders,
        totalUsers,
        totalRevenue:     revenueData[0]?.total || 0,
        lowStockProducts
      }
    });
  } catch (err) {
    next(err);
  }
});

// @route   GET /api/v1/admin/users
// @desc    Get all users
router.get('/users', async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (err) {
    next(err);
  }
});

// @route   DELETE /api/v1/admin/users/:id
router.delete('/users/:id', async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return next(new ErrorResponse('User not found', 404));
    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    next(err);
  }
});

// @route   GET /api/v1/admin/orders
// @desc    Get all orders with user and product details
router.get('/orders', async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .populate('products.product', 'name price image')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (err) {
    next(err);
  }
});

// @route   DELETE /api/v1/admin/products/bulk-delete
router.delete('/products/bulk-delete', async (req, res, next) => {
  try {
    const { productIds } = req.body;
    if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
      return next(new ErrorResponse('Product IDs are required', 400));
    }
    const result = await Product.deleteMany({ _id: { $in: productIds } });
    res.status(200).json({
      success: true,
      message: `${result.deletedCount} product(s) deleted`
    });
  } catch (err) {
    next(err);
  }
});

// @route   PUT /api/v1/admin/products/bulk-update-stock
router.put('/products/bulk-update-stock', async (req, res, next) => {
  try {
    const { productIds, stockChange } = req.body;
    if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
      return next(new ErrorResponse('Product IDs are required', 400));
    }
    if (typeof stockChange !== 'number') {
      return next(new ErrorResponse('stockChange must be a number', 400));
    }
    const result = await Product.updateMany(
      { _id: { $in: productIds } },
      { $inc: { stock: stockChange } }
    );
    res.status(200).json({
      success: true,
      message: `Stock updated for ${result.modifiedCount} product(s)`
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
