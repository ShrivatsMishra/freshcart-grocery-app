const express = require('express');
const router = express.Router();

const PROMO_CODES = {
  FRESH10: { type: 'percent', value: 10, label: '10% off your subtotal' },
  FREESHIP: { type: 'freeship', value: 0, label: 'Free express delivery' },
};

// POST /api/payment/validate-promo — validate a coupon code and calculate discount
router.post('/validate-promo', (req, res) => {
  const { code, subtotal = 0 } = req.body || {};
  const normalized = String(code || '').trim().toUpperCase();

  if (!normalized) {
    return res.status(400).json({ error: 'Please enter a promo code' });
  }

  const promo = PROMO_CODES[normalized];
  if (!promo) {
    return res.status(404).json({ error: `Invalid promo code "${normalized}". Try FRESH10 or FREESHIP.` });
  }

  const discount =
    promo.type === 'percent' ? Math.round((subtotal * promo.value) / 100) : 0;

  res.json({
    valid: true,
    code: normalized,
    type: promo.type,
    discount,
    freeDelivery: promo.type === 'freeship',
    label: promo.label,
  });
});

// POST /api/payment/process — simulate payment gateway authorization & charge
router.post('/process', async (req, res) => {
  try {
    const { amount, method } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid payment amount' });
    }

    if (!method) {
      return res.status(400).json({ error: 'Payment method is required' });
    }

    // Generate authentic transaction reference
    const timestamp = Date.now();
    const randSuffix = Math.random().toString(36).substring(2, 7).toUpperCase();
    const transactionId = `PAY_${method.toUpperCase()}_${timestamp}_${randSuffix}`;

    // Simulate 350ms network gateway verification
    await new Promise((resolve) => setTimeout(resolve, 350));

    res.json({
      success: true,
      transactionId,
      amount,
      currency: 'INR',
      method,
      status: method === 'COD' ? 'pending_cod' : 'completed',
      gateway: 'FreshCart SecurePay Gateway (256-Bit SSL)',
      timestamp: new Date().toISOString(),
      message: method === 'COD'
        ? 'Order placed with Pay on Delivery'
        : 'Payment authorized and captured successfully'
    });
  } catch (err) {
    console.error('Payment processing error:', err);
    res.status(500).json({ error: 'Payment processing failed. Please try again.' });
  }
});

// GET /api/payment/methods — list active payment methods
router.get('/methods', (req, res) => {
  res.json({
    currency: 'INR',
    methods: [
      { id: 'UPI', name: 'Instant UPI', description: 'Google Pay, PhonePe, Paytm, QR' },
      { id: 'CARD', name: 'Credit / Debit Card', description: 'Visa, Mastercard, RuPay, Amex' },
      { id: 'NETBANKING', name: 'Net Banking', description: 'All major Indian banks' },
      { id: 'COD', name: 'Cash on Delivery', description: 'Pay cash or UPI at delivery' }
    ]
  });
});

module.exports = router;
