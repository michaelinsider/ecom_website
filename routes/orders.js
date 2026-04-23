const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const Order = require('../models/Order');

router.post('/checkout', async (req, res) => {
  try {
    const cart = req.session.cart;
    if (!cart || cart.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    const { name, email, address, city, zip, country, paymentMethod } = req.body;
    if (!name || !email || !address || !city || !zip || !country) {
      return res.status(400).json({ error: 'All shipping fields are required' });
    }

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = subtotal >= 50 ? 0 : 5.99;
    const total = subtotal + shipping;

    const order = await Order.create({
      orderId: 'ORD-' + uuidv4().slice(0, 8).toUpperCase(),
      user: req.session.user ? req.session.user.id : null,
      guestEmail: req.session.user ? '' : email,
      items: cart.map(item => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        size: item.size,
        color: item.color
      })),
      subtotal: parseFloat(subtotal.toFixed(2)),
      shipping: parseFloat(shipping.toFixed(2)),
      total: parseFloat(total.toFixed(2)),
      shippingAddress: { name, email, address, city, zip, country },
      paymentMethod: paymentMethod || 'demo-card',
      status: 'confirmed'
    });

    req.session.cart = [];
    res.json({ success: true, orderId: order.orderId });
  } catch (err) {
    res.status(500).json({ error: 'Failed to place order. Please try again.' });
  }
});

module.exports = router;
