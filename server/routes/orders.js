const express = require('express');
const router = express.Router();
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { readJSON, writeJSON } = require('../helpers/fileStore');

const ORDERS_FILE   = path.join(__dirname, '../data/orders.json');
const CART_FILE     = path.join(__dirname, '../data/cart.json');
const PRODUCTS_FILE = path.join(__dirname, '../data/products.json');

// POST /api/orders — place an order from the current cart
router.post('/', (req, res) => {
  try {
    const cart = readJSON(CART_FILE);

    if (!cart.items || cart.items.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    const products = readJSON(PRODUCTS_FILE);

    // Validate stock for all items first
    for (const item of cart.items) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) {
        return res.status(404).json({ error: `Product ${item.productId} not found` });
      }
      if (product.stock < item.quantity) {
        return res.status(409).json({
          error: `Insufficient stock for "${product.name}". Available: ${product.stock}, requested: ${item.quantity}`
        });
      }
    }

    // Build order items (snapshot product info) and decrement stock
    const orderItems = [];
    for (const item of cart.items) {
      const productIndex = products.findIndex((p) => p.id === item.productId);
      const product = products[productIndex];

      orderItems.push({
        productId: product.id,
        name:      product.name,
        price:     product.price,
        quantity:  item.quantity
      });

      products[productIndex].stock -= item.quantity;
    }

    const {
      paymentMethod = 'UPI',
      paymentStatus = 'completed',
      transactionId = `PAY_${Date.now()}_${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      customer = {},
      promoCode = null,
      deliverySlot = 'Express (20 mins)'
    } = req.body || {};

    // Calculate total with optional promo code
    const total = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const normalizedPromo = promoCode ? String(promoCode).trim().toUpperCase() : null;
    const discount = normalizedPromo === 'FRESH10' ? Math.round(total * 0.1) : 0;
    const freeDeliveryThreshold = 499;
    const deliveryFee = total >= freeDeliveryThreshold || normalizedPromo === 'FREESHIP' ? 0 : 40;
    const grandTotal = Math.max(1, Math.round((total - discount + deliveryFee) * 100) / 100);

    // Create order
    const order = {
      id:            uuidv4(),
      items:         orderItems,
      subtotal:      Math.round(total * 100) / 100,
      discount,
      promoCode:     discount > 0 || normalizedPromo === 'FREESHIP' ? normalizedPromo : null,
      deliveryFee:   deliveryFee,
      deliverySlot,
      total:         grandTotal,
      status:        'placed',
      payment: {
        method:        paymentMethod,
        status:        paymentMethod === 'COD' ? 'pending_cod' : paymentStatus,
        transactionId: transactionId,
        paidAt:        new Date().toISOString()
      },
      customer: {
        name:    customer.name || 'Valued Customer',
        phone:   customer.phone || '+91 98765 43210',
        address: customer.address || 'Flat 402, Lotus Residency, Indiranagar',
        city:    customer.city || 'Bengaluru',
        pincode: customer.pincode || '560038'
      },
      createdAt:     new Date().toISOString()
    };

    // Persist everything
    const orders = readJSON(ORDERS_FILE);
    orders.unshift(order); // newest first
    writeJSON(ORDERS_FILE, orders);
    writeJSON(PRODUCTS_FILE, products);
    writeJSON(CART_FILE, { items: [] });

    res.status(201).json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to place order' });
  }
});

// GET /api/orders — list all orders (newest first)
router.get('/', (req, res) => {
  try {
    const orders = readJSON(ORDERS_FILE);
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Failed to read orders' });
  }
});

// GET /api/orders/:id — get single order
router.get('/:id', (req, res) => {
  try {
    const orders = readJSON(ORDERS_FILE);
    const order = orders.find((o) => o.id === req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: 'Failed to read order' });
  }
});

// PATCH /api/orders/:id/cancel — cancel an active order and restore stock
router.patch('/:id/cancel', (req, res) => {
  try {
    const orders = readJSON(ORDERS_FILE);
    const orderIndex = orders.findIndex((o) => o.id === req.params.id);
    if (orderIndex === -1) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const order = orders[orderIndex];
    if (order.status === 'cancelled') {
      return res.status(400).json({ error: 'Order is already cancelled' });
    }
    if (order.status === 'delivered') {
      return res.status(400).json({ error: 'Delivered orders cannot be cancelled' });
    }

    // Restore product stock
    const products = readJSON(PRODUCTS_FILE);
    for (const item of order.items || []) {
      const pIdx = products.findIndex((p) => p.id === item.productId);
      if (pIdx !== -1) {
        products[pIdx].stock += item.quantity;
      }
    }

    order.status = 'cancelled';
    order.cancelledAt = new Date().toISOString();
    orders[orderIndex] = order;

    writeJSON(PRODUCTS_FILE, products);
    writeJSON(ORDERS_FILE, orders);
    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to cancel order' });
  }
});

// PATCH /api/orders/:id/status — update fulfillment status (Admin)
router.patch('/:id/status', (req, res) => {
  try {
    const allowed = ['placed', 'packed', 'out_for_delivery', 'delivered', 'cancelled'];
    const { status } = req.body || {};
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: `Invalid status. Allowed: ${allowed.join(', ')}` });
    }

    const orders = readJSON(ORDERS_FILE);
    const orderIndex = orders.findIndex((o) => o.id === req.params.id);
    if (orderIndex === -1) {
      return res.status(404).json({ error: 'Order not found' });
    }

    orders[orderIndex].status = status;
    orders[orderIndex].updatedAt = new Date().toISOString();
    writeJSON(ORDERS_FILE, orders);
    res.json(orders[orderIndex]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

module.exports = router;
