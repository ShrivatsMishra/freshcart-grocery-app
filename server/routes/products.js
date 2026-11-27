const express = require('express');
const router = express.Router();
const path = require('path');
const { readJSON, writeJSON } = require('../helpers/fileStore');

const PRODUCTS_FILE = path.join(__dirname, '../data/products.json');

// GET /api/products — list all, with optional ?category= and ?search= filtering
router.get('/', (req, res) => {
  try {
    let products = readJSON(PRODUCTS_FILE);
    const { category, search } = req.query;

    if (category) {
      products = products.filter(
        (p) => p.category.toLowerCase() === category.toLowerCase()
      );
    }

    if (search) {
      const term = search.toLowerCase();
      products = products.filter((p) =>
        p.name.toLowerCase().includes(term)
      );
    }

    res.json(products);
  } catch (err) {
    res.status(500).json({ error: 'Failed to read products' });
  }
});

// GET /api/products/:id — get single product
router.get('/:id', (req, res) => {
  try {
    const products = readJSON(PRODUCTS_FILE);
    const product = products.find((p) => p.id === req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: 'Failed to read products' });
  }
});

// POST /api/products — create a new product
router.post('/', (req, res) => {
  try {
    const products = readJSON(PRODUCTS_FILE);
    const { v4: uuidv4 } = require('uuid');
    const newProduct = { id: uuidv4(), ...req.body };
    products.push(newProduct);
    writeJSON(PRODUCTS_FILE, products);
    res.status(201).json(newProduct);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// PUT /api/products/:id — update a product
router.put('/:id', (req, res) => {
  try {
    const products = readJSON(PRODUCTS_FILE);
    const index = products.findIndex((p) => p.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Product not found' });
    }
    products[index] = { ...products[index], ...req.body };
    writeJSON(PRODUCTS_FILE, products);
    res.json(products[index]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update product' });
  }
});

// DELETE /api/products/:id — delete a product
router.delete('/:id', (req, res) => {
  try {
    let products = readJSON(PRODUCTS_FILE);
    const index = products.findIndex((p) => p.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Product not found' });
    }
    products.splice(index, 1);
    writeJSON(PRODUCTS_FILE, products);
    res.json({ message: 'deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

module.exports = router;
