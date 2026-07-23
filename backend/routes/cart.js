const express = require('express');
const { readDb, writeDb } = require('../db');
const { authRequired } = require('../middleware/auth');

const router = express.Router();
router.use(authRequired);

function getCartWithDetails(db, userId) {
  const cartItems = db.carts[userId] || [];
  const detailed = cartItems.map(item => {
    const product = db.products.find(p => p.id === item.productId);
    return {
      productId: item.productId,
      quantity: item.quantity,
      name: product ? product.name : 'Unknown product',
      price: product ? product.price : 0,
      image: product ? product.image : '',
      stock: product ? product.stock : 0,
      subtotal: product ? Number((product.price * item.quantity).toFixed(2)) : 0
    };
  });
  const total = Number(detailed.reduce((sum, i) => sum + i.subtotal, 0).toFixed(2));
  return { items: detailed, total };
}

// GET /api/cart
router.get('/', (req, res) => {
  const db = readDb();
  res.json(getCartWithDetails(db, req.user.id));
});

// POST /api/cart  { productId, quantity }
router.post('/', (req, res) => {
  const { productId, quantity } = req.body;
  const qty = Number(quantity) || 1;

  if (!productId) {
    return res.status(400).json({ error: 'productId is required.' });
  }

  const db = readDb();
  const product = db.products.find(p => p.id === Number(productId));
  if (!product) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  if (!db.carts[req.user.id]) db.carts[req.user.id] = [];
  const cart = db.carts[req.user.id];
  const existing = cart.find(i => i.productId === Number(productId));

  const currentQty = existing ? existing.quantity : 0;
  if (currentQty + qty > product.stock) {
    return res.status(400).json({ error: `Only ${product.stock} in stock.` });
  }

  if (existing) {
    existing.quantity += qty;
  } else {
    cart.push({ productId: Number(productId), quantity: qty });
  }

  writeDb(db);
  res.status(201).json(getCartWithDetails(db, req.user.id));
});

// PUT /api/cart/:productId  { quantity }
router.put('/:productId', (req, res) => {
  const { quantity } = req.body;
  const productId = Number(req.params.productId);
  const qty = Number(quantity);

  if (!qty || qty < 1) {
    return res.status(400).json({ error: 'quantity must be at least 1.' });
  }

  const db = readDb();
  const product = db.products.find(p => p.id === productId);
  if (product && qty > product.stock) {
    return res.status(400).json({ error: `Only ${product.stock} in stock.` });
  }

  const cart = db.carts[req.user.id] || [];
  const item = cart.find(i => i.productId === productId);
  if (!item) {
    return res.status(404).json({ error: 'Item not in cart.' });
  }

  item.quantity = qty;
  writeDb(db);
  res.json(getCartWithDetails(db, req.user.id));
});

// DELETE /api/cart/:productId
router.delete('/:productId', (req, res) => {
  const productId = Number(req.params.productId);
  const db = readDb();
  db.carts[req.user.id] = (db.carts[req.user.id] || []).filter(i => i.productId !== productId);
  writeDb(db);
  res.json(getCartWithDetails(db, req.user.id));
});

// DELETE /api/cart  (clear cart)
router.delete('/', (req, res) => {
  const db = readDb();
  db.carts[req.user.id] = [];
  writeDb(db);
  res.json(getCartWithDetails(db, req.user.id));
});

module.exports = router;
