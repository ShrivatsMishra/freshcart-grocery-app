const BASE = '/api'

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error || 'Request failed')
  }
  return res.json()
}

// ── Products ──────────────────────────────────────────────────────────────────

export function getProducts({ category = '', search = '' } = {}) {
  const params = new URLSearchParams()
  if (category) params.set('category', category)
  if (search) params.set('search', search)
  const qs = params.toString()
  return request(`/products${qs ? `?${qs}` : ''}`)
}

export function getProduct(id) {
  return request(`/products/${id}`)
}

// ── Cart ──────────────────────────────────────────────────────────────────────

export function getCart() {
  return request('/cart')
}

export function addToCart(productId, quantity = 1) {
  return request('/cart/items', {
    method: 'POST',
    body: JSON.stringify({ productId, quantity }),
  })
}

export function updateCartItem(productId, quantity) {
  return request(`/cart/items/${productId}`, {
    method: 'PUT',
    body: JSON.stringify({ quantity }),
  })
}

export function removeFromCart(productId) {
  return request(`/cart/items/${productId}`, { method: 'DELETE' })
}

export function clearCart() {
  return request('/cart', { method: 'DELETE' })
}

// ── Orders & Payment ──────────────────────────────────────────────────────────

export function validatePromoCode(code, subtotal) {
  return request('/payment/validate-promo', {
    method: 'POST',
    body: JSON.stringify({ code, subtotal }),
  })
}

export function processPayment(paymentDetails) {
  return request('/payment/process', {
    method: 'POST',
    body: JSON.stringify(paymentDetails),
  })
}

export function placeOrder(orderData = {}) {
  return request('/orders', {
    method: 'POST',
    body: JSON.stringify(orderData),
  })
}

export function getOrders() {
  return request('/orders')
}

export function getOrder(id) {
  return request(`/orders/${id}`)
}

export function cancelOrder(id) {
  return request(`/orders/${id}/cancel`, { method: 'PATCH' })
}

export function updateOrderStatus(id, status) {
  return request(`/orders/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}

// ── Admin Product CRUD ────────────────────────────────────────────────────────

export function createProduct(data) {
  return request('/products', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function updateProduct(id, data) {
  return request(`/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export function deleteProduct(id) {
  return request(`/products/${id}`, { method: 'DELETE' })
}
