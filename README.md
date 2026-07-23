# CodeAlpha Task 1 — Simple E-commerce Store

A full-stack e-commerce web app built with **Express.js** (Node.js) on the backend
and plain **HTML, CSS, and JavaScript** on the frontend — no frontend framework
required, as permitted by the task brief.

## Features

- 🛍️ **Product listings** — grid view with category filters and search
- 📄 **Product details page** — full description, stock, quantity selector
- 🛒 **Shopping cart** — add, update quantity, remove items, running total
- 👤 **User registration / login** — secure password hashing (bcrypt) + JWT auth
- 📦 **Order processing** — checkout with shipping address, stock deduction, order history
- 💾 **Database** — persistent JSON-file data store for products, users, carts, and orders
  (zero external setup required; swap in MongoDB/PostgreSQL later by editing `backend/db.js` only)

## Tech Stack

| Layer      | Technology                                   |
|------------|-----------------------------------------------|
| Frontend   | HTML5, CSS3, Vanilla JavaScript (fetch API)   |
| Backend    | Node.js, Express.js                           |
| Auth       | JSON Web Tokens (JWT) + bcryptjs password hashing |
| Database   | File-based JSON store (`backend/data/db.json`, auto-created) |

## Project Structure

```
ecommerce-app/
├── backend/
│   ├── server.js            # Express app entry point (serves API + frontend)
│   ├── db.js                # File-based database layer (seed data + read/write)
│   ├── middleware/
│   │   └── auth.js          # JWT verification middleware
│   ├── routes/
│   │   ├── auth.js          # /api/auth/register, /login, /me
│   │   ├── products.js      # /api/products, /api/products/:id
│   │   ├── cart.js          # /api/cart (GET/POST/PUT/DELETE)
│   │   └── orders.js        # /api/orders (place order, order history)
│   ├── data/db.json          # Auto-created on first run (your local "database")
│   └── package.json
└── frontend/
    ├── index.html            # Home page — product grid
    ├── product.html          # Product details page
    ├── cart.html             # Shopping cart + checkout
    ├── login.html / register.html
    ├── orders.html           # Order history
    ├── css/style.css
    └── js/
        ├── api.js            # Shared fetch wrapper, auth state, navbar
        ├── products.js       # Home page logic
        ├── product-detail.js
        ├── auth.js
        ├── cart.js
        └── orders.js
```

## How to Run

1. Install dependencies:
   ```bash
   cd backend
   npm install
   ```

2. Start the server:
   ```bash
   npm start
   ```

3. Open your browser at **http://localhost:3000**

That's it — the Express server serves both the REST API (`/api/...`) and the
static frontend files, so you only need to run one process.

> The first time you run it, `backend/data/db.json` is created automatically
> with 8 seed products. Delete that file any time to reset the store.

## API Reference

| Method | Endpoint                  | Auth required | Description                          |
|--------|----------------------------|:--------------:|---------------------------------------|
| POST   | `/api/auth/register`       | No             | Create a new account                  |
| POST   | `/api/auth/login`          | No             | Log in, receive a JWT                 |
| GET    | `/api/auth/me`             | Yes            | Get current logged-in user            |
| GET    | `/api/products`            | No             | List products (`?category=`, `?search=`) |
| GET    | `/api/products/categories` | No             | List distinct categories              |
| GET    | `/api/products/:id`        | No             | Get a single product                  |
| GET    | `/api/cart`                | Yes            | Get current user's cart               |
| POST   | `/api/cart`                | Yes            | Add item to cart `{ productId, quantity }` |
| PUT    | `/api/cart/:productId`     | Yes            | Update item quantity `{ quantity }`   |
| DELETE | `/api/cart/:productId`     | Yes            | Remove one item from cart             |
| DELETE | `/api/cart`                | Yes            | Clear the entire cart                 |
| POST   | `/api/orders`              | Yes            | Place an order from the cart `{ address }` |
| GET    | `/api/orders`               | Yes            | Get logged-in user's order history    |
| GET    | `/api/orders/:id`           | Yes            | Get a single order                    |

All authenticated requests must include:
```
Authorization: Bearer <token>
```

## Notes for Extending This Project

- **Swap the database:** Replace the functions in `backend/db.js` with real
  MongoDB (Mongoose) or PostgreSQL (Sequelize/Prisma) queries — no other file
  needs to change since every route only calls `readDb()` / `writeDb()`.
- **Environment variables:** Set `JWT_SECRET` and `PORT` in a `.env` file for
  production (currently uses sane development defaults).
- **Payments:** Order processing here creates an order record and deducts
  stock; wire up Stripe/PayPal in `routes/orders.js` for real payments.
- **Deployment:** Works as-is on Render, Railway, Heroku, or a VPS — just run
  `npm install && npm start` with `PORT` set by the platform.

---
Built for the **CodeAlpha Web Development Internship — Task 1**.
