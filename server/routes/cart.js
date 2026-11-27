const express = require('express');
const router = express.Router();
const path = require('path');
const { readJSON, writeJSON } = require('../helpers/fileStore');

const CART_FILE = path.join(__dirname, '../data/cart.json');

// GET /api/cart — get current cart
router.get('/', (req, res) => {
  try {
    const cart = readJSON(CART_FILE);
    res.json(cart);
  } catch (err) {
    res.status(500).json({ error: 'Failed to read cart' });
  }
});

// POST /api/cart or /api/cart/items — add item (or increment quantity if already in cart)
// Body: { productId, quantity }
router.post(['/', '/items'], (req, res) => {
  try {
    const { productId, quantity } = req.body;
    if (!productId || quantity == null || quantity < 1) {
      return res.status(400).json({ error: 'productId and a positive quantity are required' });
    }

    const cart = readJSON(CART_FILE);
    const existing = cart.items.find((i) => i.productId === productId);

    if (existing) {
      existing.quantity += Number(quantity);
    } else {
      cart.items.push({ productId, quantity: Number(quantity) });
    }

    writeJSON(CART_FILE, cart);
    res.json(cart);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update cart' });
  }
});

// PUT /api/cart/:productId or /api/cart/items/:productId — set quantity of a cart item
// Body: { quantity }
router.put(['/:productId', '/items/:productId'], (req, res) => {
  try {
    const { quantity } = req.body;
    if (quantity == null || quantity < 0) {
      return res.status(400).json({ error: 'A non-negative quantity is required' });
    }

    const cart = readJSON(CART_FILE);
    const index = cart.items.findIndex((i) => i.productId === req.params.productId);

    if (index === -1) {
      return res.status(404).json({ error: 'Item not found in cart' });
    }

    if (Number(quantity) === 0) {
      cart.items.splice(index, 1);
    } else {
      cart.items[index].quantity = Number(quantity);
    }

    writeJSON(CART_FILE, cart);
    res.json(cart);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update cart item' });
  }
});

// DELETE /api/cart/:productId or /api/cart/items/:productId — remove a single item from cart
router.delete(['/:productId', '/items/:productId'], (req, res) => {
  try {
    const cart = readJSON(CART_FILE);
    const index = cart.items.findIndex((i) => i.productId === req.params.productId);

    if (index === -1) {
      return res.status(404).json({ error: 'Item not found in cart' });
    }

    cart.items.splice(index, 1);
    writeJSON(CART_FILE, cart);
    res.json(cart);
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove cart item' });
  }
});

// DELETE /api/cart — clear entire cart
router.delete('/', (req, res) => {
  try {
    const emptyCart = { items: [] };
    writeJSON(CART_FILE, emptyCart);
    res.json(emptyCart);
  } catch (err) {
    res.status(500).json({ error: 'Failed to clear cart' });
  }
});

module.exports = router;
