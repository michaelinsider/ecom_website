# ThreadCo

A full-stack clothing e-commerce website built with Node.js, Express, EJS, and MongoDB.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express 4
- **Templating:** EJS (server-side rendering)
- **Database:** MongoDB via Mongoose
- **Auth:** express-session + connect-mongo + bcryptjs
- **Styling:** Vanilla CSS
- **Frontend:** Vanilla JavaScript

## Getting Started

### Prerequisites

- Node.js (v16+)
- MongoDB running locally on port 27017

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd ecom_website

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
# Edit .env with your values

# Seed the database with demo products
npm run seed

# Start the development server
npm run dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser.

## Environment Variables

| Variable         | Default                                  | Description          |
|------------------|------------------------------------------|----------------------|
| `PORT`           | `3001`                                   | Server port          |
| `MONGODB_URI`    | `mongodb://localhost:27017/ecom_website` | MongoDB connection   |
| `SESSION_SECRET` | —                                        | Session signing key  |

## Scripts

| Command         | Description                          |
|-----------------|--------------------------------------|
| `npm run dev`   | Start dev server with nodemon        |
| `npm start`     | Start production server              |
| `npm run seed`  | Seed database with demo products     |

## Project Structure

```
ecom_website/
├── server.js           # App entry point
├── config/
│   ├── db.js           # Mongoose connection
│   └── categories.js   # Static category data
├── models/
│   ├── User.js
│   ├── Product.js
│   └── Order.js
├── routes/
│   ├── pages.js        # Server-rendered page routes
│   ├── auth.js         # Auth API
│   ├── cart.js         # Cart API (session-based)
│   └── orders.js       # Order API
├── middleware/
│   └── auth.js         # requireAuth middleware
├── scripts/
│   └── seed.js         # DB seeder
├── views/              # EJS templates
└── public/             # Static assets (CSS, JS)
```

## Features

- Browse products by category (T-Shirts, Jeans, Jackets, Dresses, Accessories)
- Session-based shopping cart (works for guests and logged-in users)
- User authentication (sign up / log in)
- Checkout with order confirmation
- User profile with order history
