const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name: String,
  price: Number,
  quantity: Number,
  size: String,
  color: String
});

const orderSchema = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  guestEmail: { type: String, default: '' },
  items: [orderItemSchema],
  subtotal: Number,
  shipping: Number,
  total: Number,
  shippingAddress: {
    name: String,
    email: String,
    address: String,
    city: String,
    zip: String,
    country: String
  },
  paymentMethod: { type: String, default: 'demo-card' },
  status: { type: String, default: 'confirmed' }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
