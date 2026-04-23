const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.json({ cart: req.session.cart || [] });
});

router.post('/add', (req, res) => {
  const { productId, name, price, size, color, quantity = 1 } = req.body;

  if (!productId || !name || !price || !size || !color) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  if (!req.session.cart) req.session.cart = [];

  const existingIdx = req.session.cart.findIndex(
    item => item.productId === productId && item.size === size && item.color === color
  );

  if (existingIdx > -1) {
    req.session.cart[existingIdx].quantity += parseInt(quantity);
  } else {
    req.session.cart.push({
      productId,
      name,
      price: parseFloat(price),
      size,
      color,
      quantity: parseInt(quantity)
    });
  }

  const cartCount = req.session.cart.reduce((sum, i) => sum + i.quantity, 0);
  res.json({ success: true, cartCount });
});

router.put('/update', (req, res) => {
  const { productId, size, color, quantity } = req.body;

  if (!req.session.cart) return res.json({ success: true });

  const idx = req.session.cart.findIndex(
    item => item.productId === productId && item.size === size && item.color === color
  );

  if (idx === -1) return res.status(404).json({ error: 'Item not found' });

  if (parseInt(quantity) <= 0) {
    req.session.cart.splice(idx, 1);
  } else {
    req.session.cart[idx].quantity = parseInt(quantity);
  }

  const cartCount = req.session.cart.reduce((sum, i) => sum + i.quantity, 0);
  res.json({ success: true, cartCount });
});

router.delete('/remove', (req, res) => {
  const { productId, size, color } = req.body;

  if (!req.session.cart) return res.json({ success: true });

  req.session.cart = req.session.cart.filter(
    item => !(item.productId === productId && item.size === size && item.color === color)
  );

  const cartCount = req.session.cart.reduce((sum, i) => sum + i.quantity, 0);
  res.json({ success: true, cartCount });
});

module.exports = router;
