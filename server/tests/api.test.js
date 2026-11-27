const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../index');

let server;
let baseUrl;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

describe('FreshCart API', () => {
  it('GET / returns running status', async () => {
    const res = await fetch(`${baseUrl}/`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'FreshCart API is running');
  });

  it('GET /api/products returns product list', async () => {
    const res = await fetch(`${baseUrl}/api/products`);
    assert.equal(res.status, 200);
    const products = await res.json();
    assert.ok(Array.isArray(products));
    assert.ok(products.length > 0);
    assert.ok(products[0].id && products[0].name && typeof products[0].price === 'number');
  });

  it('GET /api/payment/methods lists INR payment channels', async () => {
    const res = await fetch(`${baseUrl}/api/payment/methods`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.currency, 'INR');
    assert.ok(data.methods.some((m) => m.id === 'UPI'));
    assert.ok(data.methods.some((m) => m.id === 'CARD'));
  });

  it('POST /api/payment/validate-promo validates FRESH10 and rejects unknown codes', async () => {
    const validRes = await fetch(`${baseUrl}/api/payment/validate-promo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'fresh10', subtotal: 500 }),
    });
    assert.equal(validRes.status, 200);
    const validData = await validRes.json();
    assert.equal(validData.valid, true);
    assert.equal(validData.discount, 50);

    const invalidRes = await fetch(`${baseUrl}/api/payment/validate-promo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'INVALID99', subtotal: 500 }),
    });
    assert.equal(invalidRes.status, 404);
  });

  it('POST /api/payment/process returns transactionId for valid payload', async () => {
    const res = await fetch(`${baseUrl}/api/payment/process`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: 250, method: 'UPI' }),
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.transactionId.startsWith('PAY_UPI_'));
    assert.equal(data.status, 'completed');
  });

  it('PATCH /api/orders/:id/status rejects invalid status and missing order', async () => {
    const badStatusRes = await fetch(`${baseUrl}/api/orders/nonexistent/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'bogus' }),
    });
    assert.equal(badStatusRes.status, 400);

    const missingRes = await fetch(`${baseUrl}/api/orders/nonexistent/cancel`, {
      method: 'PATCH',
    });
    assert.equal(missingRes.status, 404);
  });
});
