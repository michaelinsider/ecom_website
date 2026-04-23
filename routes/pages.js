const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const categories = require('../config/categories');
const { requireAuth } = require('../middleware/auth');

router.get('/', async (req, res) => {
  try {
    const products = await Product.find({});
    res.render('index', { categories, products, title: 'ThreadCo — Modern Clothing' });
  } catch (err) {
    res.render('index', { categories, products: [], title: 'ThreadCo — Modern Clothing' });
  }
});

router.get('/category/:slug', async (req, res) => {
  const category = categories.find(c => c.slug === req.params.slug);
  if (!category) return res.redirect('/');

  const products = await Product.find({ category: req.params.slug });
  res.render('category', { category, products, categories, title: `${category.name} — ThreadCo` });
});

router.get('/product/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.redirect('/');
    res.render('product', { product, categories, title: `${product.name} — ThreadCo` });
  } catch {
    res.redirect('/');
  }
});

router.get('/cart', (req, res) => {
  const cart = req.session.cart || [];
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal >= 50 ? 0 : (cart.length > 0 ? 5.99 : 0);
  res.render('cart', {
    cart,
    subtotal: subtotal.toFixed(2),
    shipping: shipping.toFixed(2),
    total: (subtotal + shipping).toFixed(2),
    categories,
    title: 'Shopping Cart — ThreadCo'
  });
});

router.get('/checkout', (req, res) => {
  const cart = req.session.cart || [];
  if (cart.length === 0) return res.redirect('/cart');

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal >= 50 ? 0 : 5.99;
  const user = req.session.user;

  res.render('checkout', {
    cart,
    subtotal: subtotal.toFixed(2),
    shipping: shipping.toFixed(2),
    total: (subtotal + shipping).toFixed(2),
    user,
    categories,
    title: 'Checkout — ThreadCo'
  });
});

router.get('/success/:orderId', async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId });
    if (!order) return res.redirect('/');
    res.render('success', { order, categories, title: 'Order Confirmed — ThreadCo' });
  } catch {
    res.redirect('/');
  }
});

router.get('/auth', (req, res) => {
  if (req.session.user) return res.redirect('/user');
  const redirect = req.query.redirect || '/user';
  res.render('auth', { redirect, categories, title: 'Sign In — ThreadCo' });
});

router.get('/user', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.session.user.id).lean();
    const orders = await Order.find({ user: req.session.user.id }).sort({ createdAt: -1 }).limit(5).lean();
    res.render('user', { userProfile: user, orders, categories, title: 'My Account — ThreadCo' });
  } catch {
    res.redirect('/');
  }
});

module.exports = router;
