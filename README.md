# OmniRetail — MERN Omni-Channel Platform

Two fully separate domains, each a complete MERN application.

---

## Project Structure

```
omniretail/
├── domain1-pos-admin/          ← Domain 1: POS & Admin
│   ├── backend/                ← Express + MongoDB (port 5001)
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── config/
│   │   ├── utils/seed.js
│   │   └── server.js
│   └── frontend/               ← React + Vite + Tailwind (port 5173)
│       └── src/
│           ├── pages/          Dashboard, POS, Inventory, Catalog,
│           │                   Procurement, Promotions, Staff, Shift, Reports
│           ├── components/
│           ├── context/        AuthContext, CartContext
│           └── services/api.js
│
└── domain2-ecommerce/          ← Domain 2: E-Commerce
    ├── backend/                ← Express + MongoDB (port 5002)
    │   ├── controllers/
    │   ├── models/
    │   ├── routes/
    │   ├── middleware/
    │   ├── utils/seed.js
    │   └── server.js
    └── frontend/               ← React + Vite + Tailwind (port 5174)
        └── src/
            ├── pages/          Home, Products, ProductDetail,
            │                   Cart, Checkout, Orders, Profile, Auth
            ├── components/
            ├── context/        AuthContext, CartContext
            └── services/api.js
```

---

## Quick Start

### Prerequisites
- Node.js >= 18
- MongoDB running on localhost:27017

---

### Domain 1 — POS & Admin (Port 5001 / 5173)

```bash
# Backend
cd domain1-pos-admin/backend
cp .env.example .env
npm install
npm run seed        # Seed products, staff, vendors, promotions
npm run dev         # Starts on http://localhost:5001

# Frontend (new terminal)
cd domain1-pos-admin/frontend
npm install
npm run dev         # Starts on http://localhost:5173
```

**Login credentials:**
| Email | Password | Role |
|-------|----------|------|
| admin@retailos.com | Admin@123 | Super Admin |
| priya@retailos.com | Staff@123 | Cashier |
| rajan@retailos.com | Staff@123 | Store Manager |
| divya@retailos.com | Staff@123 | Warehouse Staff |

---

### Domain 2 — E-Commerce (Port 5002 / 5174)

```bash
# Backend
cd domain2-ecommerce/backend
cp .env.example .env
npm install
npm run seed        # Seed products and customers
npm run dev         # Starts on http://localhost:5002

# Frontend (new terminal)
cd domain2-ecommerce/frontend
npm install
npm run dev         # Starts on http://localhost:5174
```

**Login credentials:**
| Email | Password |
|-------|----------|
| priya@example.com | Customer@123 |
| rajan@example.com | Customer@123 |

---

## Domain 1 Features (POS & Admin)

### POS Billing Terminal
- Product grid with category filters & barcode scan simulation
- Add to cart, adjust quantity, remove items
- Customer linking with loyalty points
- Coupon codes: FLAT500, SUMMER20
- Split payment modes: Cash, UPI, Card
- Payment confirmation with loyalty points earned
- Hold bill / Clear bill

### Admin Modules
| Module | Features |
|--------|----------|
| Dashboard | Revenue chart, store performance, alerts, top products |
| Product Catalog | CRUD, pricing, margins, channel toggle (POS/E-com) |
| Inventory | Stock ledger, GRN, transfer between stores, adjustments |
| Procurement | Purchase orders, vendor management, receive GRN |
| Promotions | Create promos, coupon codes, channel targeting, activate/pause |
| Staff & Roles | RBAC (cashier/manager/admin), activate/deactivate |
| Shift Manager | Open/close shifts, Z-report, cashier performance |
| Reports | Revenue charts, category analysis, store comparison, export |

---

## Domain 2 Features (E-Commerce)

### Customer Storefront
| Page | Features |
|------|----------|
| Home | Hero banner, category grid, featured products, promo banner |
| Products | Grid view, category/price/rating filters, sort options |
| Product Detail | Variant selection, reviews, star ratings, add to cart |
| Cart | Coupon codes, quantity update, order summary |
| Checkout | 4-step: Address → Delivery → Payment → Confirm |
| Orders | Order history, status tracking, cancel, return request |
| Profile | Edit details, saved addresses, loyalty stats |
| Auth | Login / Register with demo credentials |

### Fulfillment
- Home Delivery
- BOPIS (Buy Online, Pick Up In Store)
- Free shipping on orders ₹999+

---

## API Reference

### Domain 1 APIs (Port 5001)
```
POST   /api/auth/login
GET    /api/auth/me
GET    /api/products?category=&q=
POST   /api/products
PUT    /api/products/:id
GET    /api/products/barcode/:barcode
POST   /api/transactions
GET    /api/transactions/dashboard/stats
POST   /api/shifts/open
POST   /api/shifts/close
GET    /api/shifts/active
GET    /api/inventory/low-stock
POST   /api/inventory/adjust
POST   /api/inventory/transfer
GET    /api/promotions
POST   /api/promotions
POST   /api/promotions/validate
GET    /api/vendors/pos/all
POST   /api/vendors/pos
GET    /api/staff
POST   /api/staff
```

### Domain 2 APIs (Port 5002)
```
POST   /api/customers/register
POST   /api/customers/login
GET    /api/customers/me
PUT    /api/customers/me
POST   /api/customers/address
POST   /api/customers/wishlist/:productId
GET    /api/products?category=&q=&sort=
GET    /api/products/featured
GET    /api/products/:slug
POST   /api/products/:id/reviews
GET    /api/cart
POST   /api/cart/items
PUT    /api/cart/items
DELETE /api/cart/items/:sku
POST   /api/orders
GET    /api/orders
GET    /api/orders/:orderId
POST   /api/orders/:orderId/cancel
POST   /api/orders/:orderId/return
```

---

## Tech Stack

| Layer | Domain 1 | Domain 2 |
|-------|----------|----------|
| Runtime | Node.js 18+ | Node.js 18+ |
| Framework | Express 4 | Express 4 |
| Database | MongoDB (pos_admin_db) | MongoDB (ecommerce_db) |
| ODM | Mongoose 8 | Mongoose 8 |
| Auth | JWT (12h expiry) | JWT (7d expiry) |
| Frontend | React 18 + Vite | React 18 + Vite |
| Styling | Tailwind CSS 3 | Tailwind CSS 3 |
| Charts | Recharts | — |
| Icons | Lucide React | Lucide React |
| Notifications | React Hot Toast | React Hot Toast |
| HTTP Client | Axios | Axios |

---

## Environment Variables

### Domain 1 Backend (.env)
```
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/pos_admin_db
JWT_SECRET=pos_admin_super_secret_2024
FRONTEND_URL=http://localhost:5173
```

### Domain 2 Backend (.env)
```
PORT=5002
MONGO_URI=mongodb://127.0.0.1:27017/ecommerce_db
JWT_SECRET=ecom_super_secret_2024
FRONTEND_URL=http://localhost:5174
RAZORPAY_KEY_ID=rzp_test_xxxxx
RAZORPAY_KEY_SECRET=xxxxx
```
