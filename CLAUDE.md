# ThreadCo — E-Commerce Website

A full-stack clothing e-commerce website built with Node.js, Express, EJS, and MongoDB.

## Tech Stack

| Layer      | Technology                                |
|------------|-------------------------------------------|
| Runtime    | Node.js                                   |
| Framework  | Express 4                                 |
| Templating | EJS (server-side rendering)               |
| Database   | MongoDB via Mongoose                      |
| Auth       | express-session + connect-mongo + bcryptjs|
| Styling    | Vanilla CSS (no framework)                |
| Frontend   | Vanilla JavaScript (no framework)         |

## Project Structure

```
ecom_website/
├── server.js               # App entry point, middleware setup, route mounting
├── .env                    # Environment variables (gitignore this)
├── .env.example            # Template for env vars
├── CLAUDE.md               # This file
│
├── config/
│   ├── db.js               # Mongoose connection
│   └── categories.js       # Static category data (slug, name, gradient)
│
├── models/
│   ├── User.js             # User schema (name, email, password hash, address)
│   ├── Product.js          # Product schema (name, price, sizes, colors, category)
│   └── Order.js            # Order schema (orderId, items, totals, shippingAddress)
│
├── routes/
│   ├── pages.js            # Server-rendered page routes (GET /, /category/:slug, etc.)
│   ├── auth.js             # Auth API (POST /api/auth/signup, /login, /logout)
│   ├── cart.js             # Cart API (session-based; GET/POST/PUT/DELETE /api/cart)
│   └── orders.js           # Order API (POST /api/orders/checkout)
│
├── middleware/
│   └── auth.js             # requireAuth middleware — redirects to /auth if not logged in
│
├── scripts/
│   └── seed.js             # Populates DB with 2 demo products (run: npm run seed)
│
├── views/
│   ├── partials/
│   │   ├── header.ejs      # HTML head, sticky nav (logo, category links, cart/user icons)
│   │   └── footer.ejs      # Footer, toast element, main.js script tag
│   ├── index.ejs           # Home: hero, category grid, featured products, features strip
│   ├── category.ejs        # Category listing with product grid
│   ├── product.ejs         # Product detail: size/color picker, add to cart
│   ├── cart.ejs            # Cart table with live quantity update, order summary
│   ├── checkout.ejs        # Checkout form + dummy payment options + order summary
│   ├── success.ejs         # Order confirmation with orderId
│   ├── auth.ejs            # Tabbed login / signup form (AJAX)
│   └── user.ejs            # User profile + recent orders
│
└── public/
    ├── css/style.css        # All styles (CSS custom properties, responsive)
    └── js/main.js           # All client JS (cart, auth, checkout, toast)
```

## Pages & Routes

| URL                    | View          | Auth Required | Description                        |
|------------------------|---------------|---------------|------------------------------------|
| `GET /`                | index.ejs     | No            | Home page                          |
| `GET /category/:slug`  | category.ejs  | No            | Products filtered by category      |
| `GET /product/:id`     | product.ejs   | No            | Product detail page                |
| `GET /cart`            | cart.ejs      | No            | Shopping cart (session-based)      |
| `GET /checkout`        | checkout.ejs  | No            | Checkout form (redirects if empty) |
| `GET /success/:orderId`| success.ejs   | No            | Order confirmation                 |
| `GET /auth`            | auth.ejs      | No (redirect if logged in) | Login / signup    |
| `GET /user`            | user.ejs      | **Yes**       | User profile + order history       |

## API Endpoints

| Method | Path                   | Description                              |
|--------|------------------------|------------------------------------------|
| POST   | /api/auth/signup       | Create account, sets session             |
| POST   | /api/auth/login        | Authenticate, sets session               |
| POST   | /api/auth/logout       | Destroy session                          |
| GET    | /api/cart              | Get current session cart                 |
| POST   | /api/cart/add          | Add item to session cart                 |
| PUT    | /api/cart/update       | Update item quantity                     |
| DELETE | /api/cart/remove       | Remove item from cart                    |
| POST   | /api/orders/checkout   | Create Order document, clear cart        |

## Data Models

### User
- `name`, `email` (unique), `password` (bcrypt hashed)
- `phone`, `address`, `city`, `country` (optional profile fields)
- `createdAt`, `updatedAt` (timestamps)

### Product
- `name`, `description`, `price` (USD)
- `category` (matches category slug)
- `sizes` (array of strings, e.g. `['S','M','L']`)
- `colors` (array of strings, e.g. `['White','Black']`)
- `imageGradient` (CSS gradient string used as product image)
- `stock`

### Order
- `orderId` (generated: `ORD-XXXXXXXX`)
- `user` (ObjectId ref, null for guests)
- `items` (embedded: productId, name, price, quantity, size, color)
- `subtotal`, `shipping`, `total` (USD)
- `shippingAddress` (name, email, address, city, zip, country)
- `paymentMethod`, `status`

## Session & Auth

Sessions are stored in MongoDB via `connect-mongo`. The session stores:
- `req.session.user` — `{ id, name, email }` when logged in
- `req.session.cart` — array of cart items (persists across login)

`res.locals.user` and `res.locals.cartCount` are set globally for every EJS template.

## Cart Architecture

The cart lives entirely in the server session (`req.session.cart`). No Cart model in MongoDB.
- Cart is keyed by `(productId + size + color)` — same product in different sizes/colors = separate rows.
- On checkout, an Order document is created and `req.session.cart` is cleared.
- Cart works for both guests and logged-in users.

## Categories

Categories are static data in `config/categories.js` — no DB collection. Each has:
- `name`, `slug` (URL-safe), `description`, `gradient` (CSS gradient for visual)

The 5 categories: **T-Shirts**, **Jeans**, **Jackets**, **Dresses**, **Accessories**.

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Ensure MongoDB is running locally (default: mongodb://localhost:27017)

# 3. Seed the database with demo products
npm run seed

# 4. Start the development server
npm run dev

# Open http://localhost:3001
```

## Environment Variables

| Variable        | Default                                      | Description          |
|-----------------|----------------------------------------------|----------------------|
| `PORT`          | `3001`                                       | Server port          |
| `MONGODB_URI`   | `mongodb://localhost:27017/ecom_website`     | MongoDB connection   |
| `SESSION_SECRET`| `ecom-dev-secret-key-2024`                   | Session signing key  |

Copy `.env.example` to `.env` and update values for production.
