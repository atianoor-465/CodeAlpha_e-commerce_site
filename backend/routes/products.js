const express = require('express');
const { readDb } = require('../db');

const router = express.Router();

// GET /api/products?category=Electronics&search=phone
router.get('/', (req, res) => {
  const db = readDb();
  let products = db.products;

  const { category, search } = req.query;

  if (category && category !== 'All') {
    products = products.filter(p => p.category.toLowerCase() === category.toLowerCase());
  }

  if (search) {
    const q = search.toLowerCase();
    products = products.filter(
      p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
    );
  }

  res.json({ products });
});

// GET /api/products/categories
router.get('/categories', (req, res) => {
  const db = readDb();
  const categories = [...new Set(db.products.map(p => p.category))];
  res.json({ categories });
});

// GET /api/products/:id
router.get('/:id', (req, res) => {
  const db = readDb();
  const product = db.products.find(p => p.id === Number(req.params.id));

  if (!product) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  res.json({ product });
});

module.exports = router;
