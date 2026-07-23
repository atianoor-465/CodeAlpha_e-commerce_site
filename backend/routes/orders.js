const express = require('express');
const { readDb, writeDb } = require('../db');
const { authRequired } = require('../middleware/auth');

const router = express.Router();
router.use(authRequired);

// POST /api/orders  { address }  -> creates order from current cart
router.post('/', (req, res) => {
  const { address } = req.body;

  if (!address || !address.trim()) {
    return res.status(400).json({ error: 'Shipping address is required.' });
  }

  const db = readDb();
  const cart = db.carts[req.user.id] || [];

  if (cart.length === 0) {
    return res.status(400).json({ error: 'Your cart is empty.' });
  }

  // Validate stock and build order line items
  const items = [];
  for (const cartItem of cart) {
    const product = db.products.find(p => p.id === cartItem.productId);
    if (!product) continue;
    if (cartItem.quantity > product.stock) {
      return res.status(400).json({ error: `${product.name} only has ${product.stock} in stock.` });
    }
    items.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: cartItem.quantity,
      subtotal: Number((product.price * cartItem.quantity).toFixed(2))
    });
  }

  // Reduce stock
  items.forEach(item => {
    const product = db.products.find(p => p.id === item.productId);
    product.stock -= item.quantity;
  });

  const total = Number(items.reduce((sum, i) => sum + i.subtotal, 0).toFixed(2));

  const order = {
    id: db.nextOrderId++,
    userId: req.user.id,
    items,
    total,
    address,
    status: 'Processing',
    createdAt: new Date().toISOString()
  };

  db.orders.push(order);
  db.carts[req.user.id] = []; // clear cart after order

  writeDb(db);
  res.status(201).json({ message: 'Order placed successfully.', order });
});

// GET /api/orders  -> current user's order history
router.get('/', (req, res) => {
  const db = readDb();
  const orders = db.orders
    .filter(o => o.userId === req.user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ orders });
});

// GET /api/orders/:id
router.get('/:id', (req, res) => {
  const db = readDb();
  const order = db.orders.find(o => o.id === Number(req.params.id) && o.userId === req.user.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found.' });
  }
  res.json({ order });
});

module.exports = router;
