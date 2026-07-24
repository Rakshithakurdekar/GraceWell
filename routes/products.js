const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const ErrorResponse = require('../utils/errorResponse');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/v1/products
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const { category, search, sort, page = 1, limit = 20 } = req.query;

    let query = {};

    // Filter by category
    if (category) query.category = category;

    // Search by name or description
    if (search) {
      const regex = new RegExp(search, 'i');
      query.$or = [{ name: regex }, { description: regex }];
    }

    // Sort
    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc')  sortOption = { price:  1 };
    if (sort === 'price_desc') sortOption = { price: -1 };
    if (sort === 'name')       sortOption = { name:   1 };

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [products, total] = await Promise.all([
      Product.find(query).sort(sortOption).skip(skip).limit(parseInt(limit)),
      Product.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      pages: Math.ceil(total / parseInt(limit)),
      data: products
    });
  } catch (err) {
    next(err);
  }
});

// @route   GET /api/v1/products/search
// @access  Public
router.get('/search', async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length === 0) {
      return next(new ErrorResponse('Search query is required', 400));
    }

    const regex = new RegExp(q, 'i');
    const products = await Product.find({
      $or: [{ name: regex }, { description: regex }, { category: regex }]
    }).limit(20);

    res.status(200).json({ success: true, count: products.length, data: products });
  } catch (err) {
    next(err);
  }
});

// @route   GET /api/v1/products/:id
// @access  Public
router.get('/:id', async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return next(new ErrorResponse('Product not found', 404));
    res.status(200).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
});

// @route   POST /api/v1/products
// @access  Private/Admin
router.post('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
});

// @route   PUT /api/v1/products/:id
// @access  Private/Admin
router.put('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!product) return next(new ErrorResponse('Product not found', 404));
    res.status(200).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
});

// @route   DELETE /api/v1/products/:id
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return next(new ErrorResponse('Product not found', 404));
    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
