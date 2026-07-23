// db.js
// A tiny file-based "database" so the project runs anywhere with zero setup
// (no MongoDB/Postgres server required). Swap this out for a real DB
// (MongoDB, PostgreSQL, MySQL) in production — the rest of the app only
// talks to the functions below, so the swap is isolated to this file.

const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, 'data', 'db.json');

function defaultData() {
  return {
    users: [],
    products: [
      {
        id: 1,
        name: 'Wireless Bluetooth Headphones',
        description: 'Over-ear wireless headphones with active noise cancellation, 30-hour battery life, and rich bass.',
        price: 59.99,
        category: 'Electronics',
        image: 'https://picsum.photos/seed/headphones/500/400',
        stock: 25
      },
      {
        id: 2,
        name: 'Smart Fitness Watch',
        description: 'Track heart rate, sleep, steps, and workouts. Water-resistant with a 7-day battery life.',
        price: 89.99,
        category: 'Electronics',
        image: 'https://picsum.photos/seed/watch/500/400',
        stock: 15
      },
      {
        id: 3,
        name: 'Men\'s Running Shoes',
        description: 'Lightweight breathable running shoes with cushioned soles for all-day comfort.',
        price: 45.00,
        category: 'Fashion',
        image: 'https://picsum.photos/seed/shoes/500/400',
        stock: 40
      },
      {
        id: 4,
        name: 'Stainless Steel Water Bottle',
        description: 'Double-wall vacuum insulated bottle. Keeps drinks cold for 24 hours or hot for 12 hours.',
        price: 19.99,
        category: 'Home & Kitchen',
        image: 'https://picsum.photos/seed/bottle/500/400',
        stock: 60
      },
      {
        id: 5,
        name: 'Backpack for Laptop',
        description: 'Durable water-resistant backpack with padded compartment for laptops up to 15.6 inches.',
        price: 34.99,
        category: 'Fashion',
        image: 'https://picsum.photos/seed/backpack/500/400',
        stock: 30
      },
      {
        id: 6,
        name: 'Wireless Mechanical Keyboard',
        description: 'RGB backlit mechanical keyboard with hot-swappable switches and Bluetooth + USB-C connectivity.',
        price: 74.99,
        category: 'Electronics',
        image: 'https://picsum.photos/seed/keyboard/500/400',
        stock: 20
      },
      {
        id: 7,
        name: 'Ceramic Coffee Mug Set (4-Pack)',
        description: 'Set of 4 handcrafted ceramic mugs, microwave and dishwasher safe, 350ml each.',
        price: 24.99,
        category: 'Home & Kitchen',
        image: 'https://picsum.photos/seed/mugs/500/400',
        stock: 50
      },
      {
        id: 8,
        name: 'Yoga Mat with Carry Strap',
        description: 'Non-slip extra-thick yoga mat, eco-friendly TPE material, includes carry strap.',
        price: 27.50,
        category: 'Sports',
        image: 'https://picsum.photos/seed/yogamat/500/400',
        stock: 35
      }
    ],
    carts: {},     // { userId: [ { productId, quantity } ] }
    orders: [],    // { id, userId, items, total, status, address, createdAt }
    nextOrderId: 1
  };
}

function ensureDbFile() {
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultData(), null, 2));
  }
}

function readDb() {
  ensureDbFile();
  const raw = fs.readFileSync(DB_FILE, 'utf-8');
  return JSON.parse(raw);
}

function writeDb(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

module.exports = { readDb, writeDb };
