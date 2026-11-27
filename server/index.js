const express = require('express');
const cors    = require('cors');

const productsRouter = require('./routes/products');
const cartRouter     = require('./routes/cart');
const ordersRouter   = require('./routes/orders');
const paymentRouter  = require('./routes/payment');

const app  = express();
const PORT = 3001;

// ── Middleware ──────────────────────────────────────────────────────────────
app.use(cors());                        // allow all origins
app.use(express.json());                // parse JSON request bodies

// ── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/products', productsRouter);
app.use('/api/cart',     cartRouter);
app.use('/api/orders',   ordersRouter);
app.use('/api/payment',  paymentRouter);

// ── Health check ─────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({ status: 'FreshCart API is running', port: PORT });
});

// ── 404 fallback ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// ── Global error handler ──────────────────────────────────────────────────────
app.use((err, req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

// ── Start ─────────────────────────────────────────────────────────────────────
if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FreshCart API server listening on http://localhost:${PORT}`);
  });
}

module.exports = app;
