# 🛒 FreshCart — Artisanal Grocery Market

FreshCart is a modern full-stack grocery shopping web application built with **React 18**, **Vite**, **Framer Motion**, **Three.js / React Three Fiber**, and an **Express.js** backend with persistent JSON storage.

---

## 🌟 Key Features

### 1. Interactive Storefront & Spatial Motion
- **Interactive Hero Showcase**: Lazy-loaded floating grocery basket built with `@react-three/fiber` and `@react-three/drei`.
- **High-Resolution Product Photography**: Curated food photography with `onError` fallbacks across all categories (Fruits, Vegetables, Dairy, Bakery, Beverages, Snacks).
- **Quick View Modal**: Clean dark-forest-green (`#08281C`) modal with nutrition highlights, freshness badges, and synchronized Add-to-Cart / quantity stepper controls.
- **Category Pills, Search & Sorting**: Filter by category, search in real time, toggle *In Stock Only*, and sort by price.

### 2. Smart Cart & Spatial Drop-In Animation
- **Unadded vs. Added State**: Product cards and Quick View show a clean **Add to Cart** button until added, then smoothly transition into a live `− N +` stepper.
- **Slide-Over Cart Drawer & Dedicated Cart Page**: Live free-delivery progress bar (free delivery over ₹499), item steppers, and promo code support (`FRESH10` for 10% off, `FREESHIP` for free delivery).

### 3. Secure Payment Gateway & Verified Order Receipts
- **Multi-Method Checkout**: Supports **UPI** (Google Pay, PhonePe, Paytm, QR code, custom VPA), **Credit/Debit Cards** (with live card preview & validation), **Net Banking**, and **Cash on Delivery (COD)**.
- **Order History & Printable Invoices**: Every order records its Transaction ID, payment method, customer delivery details, and itemized ₹ breakdown with one-click receipt printing.

---

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite 5, React Router v6, Framer Motion, Three.js, React Three Fiber, Lucide Icons
- **Backend**: Node.js, Express.js, CORS, UUID
- **Persistence**: Local JSON store (`server/data/products.json`, `cart.json`, `orders.json`)
- **API Proxy**: Vite `/api` -> `http://127.0.0.1:3001`

---

## 📡 API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/products` | List products (supports `?category=` & `?search=`) |
| `GET` | `/api/products/:id` | Fetch single product details |
| `GET` | `/api/cart` | Get current cart items |
| `POST` | `/api/cart/items` | Add item to cart |
| `PUT` | `/api/cart/items/:id` | Update item quantity |
| `DELETE` | `/api/cart/items/:id` | Remove item from cart |
| `GET` | `/api/payment/methods` | List supported payment methods |
| `POST` | `/api/payment/validate-promo` | Validate promo code (`FRESH10`, `FREESHIP`) |
| `POST` | `/api/payment/process` | Process payment authorization |
| `POST` | `/api/orders` | Place order, decrement stock & clear cart |
| `GET` | `/api/orders` | List all placed orders |

---

## 🚀 How to Run

### Option 1: Quick Launch (Windows)
```cmd
start.bat
```

### Option 2: Manual Start
1. **Start Backend Server**:
   ```powershell
   cd server
   npm install
   node index.js
   ```
   *(Runs on `http://localhost:3001`)*

2. **Start Frontend Dev Server**:
   ```powershell
   cd client
   npm install
   npm run dev
   ```
   *(Runs on `http://localhost:5173`)*

3. **Run Backend Tests**:
   ```powershell
   cd server
   npm test
   ```
