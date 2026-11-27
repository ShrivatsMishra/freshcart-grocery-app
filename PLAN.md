# FreshCart — Grocery Selling Web Application

## 1. Feature List

### Core Features
- **Product Browsing** — Grid/list view of all grocery products with images, prices, and stock status
- **Category Filtering** — Filter products by category (Fruits, Vegetables, Dairy, Bakery, Beverages, Snacks, etc.)
- **Search** — Real-time search by product name
- **Shopping Cart** — Add/remove items, update quantities, view subtotal and total
- **Order Placement** — Checkout from cart, create an order with itemized summary
- **Order History** — View past orders with status and timestamps

### Secondary Features
- **Stock Awareness** — Disable add-to-cart when product is out of stock; prevent adding more than available stock
- **Cart Badge** — Navbar badge showing number of items in the cart
- **Responsive Design** — Mobile-friendly layout

---

## 2. Tech Stack

| Layer       | Technology                     |
|-------------|--------------------------------|
| Frontend    | React 18 + Vite, React Router |
| Styling     | CSS Modules (plain CSS)        |
| Backend     | Node.js + Express              |
| Data Store  | JSON files on disk             |
| HTTP Client | Fetch API (browser-native)     |
| Package Mgr | npm                            |

---

## 3. System Architecture Overview

```
┌─────────────────────────────────┐
│          React Frontend         │
│  (Vite dev server — port 5173)  │
│                                 │
│  Pages: Home, Cart, Orders      │
│  Components: Navbar, Product    │
│    Card, Cart Item, Search Bar  │
└──────────────┬──────────────────┘
               │  HTTP (REST JSON)
               ▼
┌─────────────────────────────────┐
│       Express API Server        │
│       (port 3001)               │
│                                 │
│  Routes: /api/products          │
│          /api/cart               │
│          /api/orders             │
│                                 │
│  Middleware: cors, json parser  │
└──────────────┬──────────────────┘
               │  fs read/write
               ▼
┌─────────────────────────────────┐
│     JSON File Data Store        │
│  data/products.json             │
│  data/cart.json                 │
│  data/orders.json               │
└─────────────────────────────────┘
```

---

## 4. Data Models

```typescript
// ── Product ──────────────────────────────────────
interface Product {
  id: string;            // UUID
  name: string;
  category: string;      // e.g. "Fruits", "Dairy"
  price: number;         // in dollars, e.g. 2.99
  image: string;         // URL or local path
  stock: number;         // available quantity
}

// ── Cart ─────────────────────────────────────────
interface CartItem {
  productId: string;     // references Product.id
  quantity: number;
}

interface Cart {
  items: CartItem[];
}

// ── Order ────────────────────────────────────────
interface OrderItem {
  productId: string;
  name: string;          // snapshot of product name at order time
  price: number;         // snapshot of price at order time
  quantity: number;
}

interface Order {
  id: string;            // UUID
  items: OrderItem[];
  total: number;         // sum of (price × quantity)
  status: string;        // "placed" | "processing" | "delivered"
  createdAt: string;     // ISO 8601 timestamp
}
```

### JSON File Shapes

**data/products.json**
```json
[
  {
    "id": "p1",
    "name": "Banana",
    "category": "Fruits",
    "price": 1.29,
    "image": "/images/banana.jpg",
    "stock": 50
  }
]
```

**data/cart.json**
```json
{
  "items": []
}
```

**data/orders.json**
```json
[]
```

---

## 5. API Endpoint Definitions

### 5.1 Products

| Method | Path                   | Description             | Request Body | Response                  |
|--------|------------------------|-------------------------|-------------|---------------------------|
| GET    | `/api/products`        | List all products. Supports query params `?category=Fruits&search=ban` | — | `Product[]` |
| GET    | `/api/products/:id`    | Get single product      | —           | `Product`                 |
| POST   | `/api/products`        | Create a product        | `Product` (without id) | `Product` (with generated id) |
| PUT    | `/api/products/:id`    | Update a product        | Partial `Product` | Updated `Product`    |
| DELETE | `/api/products/:id`    | Delete a product        | —           | `{ message: "deleted" }`  |

### 5.2 Cart

| Method | Path                        | Description                        | Request Body                | Response             |
|--------|-----------------------------|------------------------------------|-----------------------------|----------------------|
| GET    | `/api/cart`                 | Get current cart                   | —                           | `Cart`               |
| POST   | `/api/cart/items`           | Add item to cart (or increment qty)| `{ productId, quantity }`   | Updated `Cart`       |
| PUT    | `/api/cart/items/:productId`| Update quantity of a cart item     | `{ quantity }`              | Updated `Cart`       |
| DELETE | `/api/cart/items/:productId`| Remove item from cart              | —                           | Updated `Cart`       |
| DELETE | `/api/cart`                 | Clear entire cart                  | —                           | `{ items: [] }`      |

### 5.3 Orders

| Method | Path                | Description                        | Request Body | Response             |
|--------|---------------------|------------------------------------|-------------|----------------------|
| GET    | `/api/orders`       | List all orders (newest first)     | —           | `Order[]`            |
| GET    | `/api/orders/:id`   | Get single order                   | —           | `Order`              |
| POST   | `/api/orders`       | Place order from current cart. Validates stock, decrements it, snapshots product info, clears cart. | — | Created `Order` |

#### Error Responses (all endpoints)

```json
{
  "error": "Human-readable error message"
}
```
- `400` — Bad request / validation failure
- `404` — Resource not found
- `409` — Conflict (e.g. insufficient stock)
- `500` — Server error

---

## 6. Folder Structure

```
grocery-app/
├── server/                        # Express backend
│   ├── package.json
│   ├── index.js                   # Entry — creates app, listens on 3001
│   ├── routes/
│   │   ├── products.js            # /api/products routes
│   │   ├── cart.js                # /api/cart routes
│   │   └── orders.js             # /api/orders routes
│   ├── data/
│   │   ├── products.json          # Seed product data
│   │   ├── cart.json              # Current cart state
│   │   └── orders.json           # Order history
│   └── helpers/
│       └── fileStore.js           # readJSON / writeJSON utilities
│
├── client/                        # React + Vite frontend
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   ├── public/
│   │   └── images/                # Product images
│   └── src/
│       ├── main.jsx               # React root + Router
│       ├── App.jsx                # Layout shell (Navbar + Outlet)
│       ├── App.css
│       ├── pages/
│       │   ├── Home.jsx           # Product grid + search + category filter
│       │   ├── Home.css
│       │   ├── CartPage.jsx       # Cart view + checkout button
│       │   ├── CartPage.css
│       │   ├── Orders.jsx         # Order history list
│       │   └── Orders.css
│       ├── components/
│       │   ├── Navbar.jsx         # App bar with links + cart badge
│       │   ├── Navbar.css
│       │   ├── ProductCard.jsx    # Single product tile
│       │   ├── ProductCard.css
│       │   ├── CartItem.jsx       # Single row in cart
│       │   ├── CartItem.css
│       │   ├── SearchBar.jsx      # Search input
│       │   └── SearchBar.css
│       └── api/
│           └── api.js             # Fetch wrappers for all endpoints
│
└── README.md
```

---

## 7. Key Implementation Notes

1. **Vite proxy** — `vite.config.js` should proxy `/api` requests to `http://localhost:3001` so the frontend can call the API without CORS issues during development.
2. **File store helper** — `fileStore.js` exposes `readJSON(filePath)` and `writeJSON(filePath, data)` using `fs.readFileSync` / `fs.writeFileSync` for simplicity.
3. **Seed data** — `products.json` ships with 12–16 pre-populated grocery items across categories so the app works immediately.
4. **UUIDs** — Use `crypto.randomUUID()` (Node 19+) or the `uuid` package for generating IDs.
5. **Cart is global/singleton** — One cart stored in `cart.json` (single-user app, no auth).
6. **Order placement flow** — `POST /api/orders` reads cart → validates each item's stock → creates order with price snapshots → decrements stock in `products.json` → clears `cart.json` → returns order.
7. **CORS** — Backend should use the `cors` npm package to allow requests from the Vite dev server origin.

---

*Plan authored by Agent 1 — Product Planner & Architect*
