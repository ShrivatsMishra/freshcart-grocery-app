import React, { useState, useEffect } from 'react'
import { Plus, PackageCheck, RefreshCw, Trash2, IndianRupee, Boxes, ClipboardList, AlertTriangle } from 'lucide-react'
import { getProducts, getOrders, createProduct, updateProduct, deleteProduct, updateOrderStatus } from '../api/api.js'
import './Admin.css'

const CATEGORIES = ['Fruits', 'Vegetables', 'Dairy', 'Bakery', 'Beverages', 'Snacks']
const ORDER_STATUSES = ['placed', 'packed', 'out_for_delivery', 'delivered', 'cancelled']

export default function Admin() {
  const [tab, setTab] = useState('inventory') // 'inventory' | 'orders'
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [newItem, setNewItem] = useState({
    name: '',
    category: 'Fruits',
    price: '',
    unit: 'kg',
    stock: '25',
    image: '',
  })

  const loadAll = async () => {
    setLoading(true)
    try {
      const [prods, ords] = await Promise.all([getProducts(), getOrders()])
      setProducts(prods || [])
      setOrders(ords || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  const handleAddProduct = async (e) => {
    e.preventDefault()
    if (!newItem.name.trim() || !newItem.price) return
    const created = await createProduct({
      name: newItem.name.trim(),
      category: newItem.category,
      price: Number(newItem.price),
      unit: newItem.unit.trim() || 'unit',
      stock: Number(newItem.stock) || 0,
      image:
        newItem.image.trim() ||
        'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80',
    })
    setProducts((prev) => [created, ...prev])
    setNewItem({ name: '', category: 'Fruits', price: '', unit: 'kg', stock: '25', image: '' })
  }

  const handleRestock = async (p, delta) => {
    const updated = await updateProduct(p.id, { stock: Math.max(0, p.stock + delta) })
    setProducts((prev) => prev.map((item) => (item.id === p.id ? updated : item)))
  }

  const handlePriceEdit = async (p) => {
    const next = window.prompt(`New price (₹) for ${p.name}:`, String(p.price))
    if (next === null) return
    const parsed = Number(next)
    if (Number.isNaN(parsed) || parsed <= 0) return
    const updated = await updateProduct(p.id, { price: parsed })
    setProducts((prev) => prev.map((item) => (item.id === p.id ? updated : item)))
  }

  const handleDeleteProduct = async (p) => {
    if (!window.confirm(`Delete "${p.name}" from catalog?`)) return
    await deleteProduct(p.id)
    setProducts((prev) => prev.filter((item) => item.id !== p.id))
  }

  const handleOrderStatusChange = async (orderId, status) => {
    const updated = await updateOrderStatus(orderId, status)
    setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)))
  }

  const lowStockCount = products.filter((p) => p.stock <= 5).length
  const totalRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + (Number(o.total) || 0), 0)

  return (
    <div className="admin-container">
      <div className="admin-header">
        <div>
          <span className="admin-badge">Store Operations</span>
          <h1 className="admin-title">Inventory & Order Console</h1>
        </div>
        <button type="button" className="admin-refresh-btn" onClick={loadAll}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {/* KPI Strip */}
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <Boxes size={20} className="stat-icon" />
          <div>
            <span className="stat-label">Catalog Items</span>
            <strong className="stat-value">{products.length}</strong>
          </div>
        </div>
        <div className="admin-stat-card warn">
          <AlertTriangle size={20} className="stat-icon" />
          <div>
            <span className="stat-label">Low / Out of Stock</span>
            <strong className="stat-value">{lowStockCount}</strong>
          </div>
        </div>
        <div className="admin-stat-card">
          <ClipboardList size={20} className="stat-icon" />
          <div>
            <span className="stat-label">Total Orders</span>
            <strong className="stat-value">{orders.length}</strong>
          </div>
        </div>
        <div className="admin-stat-card">
          <IndianRupee size={20} className="stat-icon" />
          <div>
            <span className="stat-label">Gross Revenue</span>
            <strong className="stat-value">₹{Math.round(totalRevenue)}</strong>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="admin-tabs">
        <button
          className={`admin-tab${tab === 'inventory' ? ' active' : ''}`}
          onClick={() => setTab('inventory')}
        >
          Inventory & Pricing ({products.length})
        </button>
        <button
          className={`admin-tab${tab === 'orders' ? ' active' : ''}`}
          onClick={() => setTab('orders')}
        >
          Order Fulfillment ({orders.length})
        </button>
      </div>

      {loading ? (
        <div className="admin-loading">Loading store console…</div>
      ) : tab === 'inventory' ? (
        <div className="admin-section">
          {/* Add Product Form */}
          <form className="admin-add-form" onSubmit={handleAddProduct}>
            <input
              type="text"
              placeholder="Product name (e.g. Hass Avocado)"
              value={newItem.name}
              onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
              required
            />
            <select
              value={newItem.category}
              onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              type="number"
              placeholder="Price (₹)"
              value={newItem.price}
              onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
              min="1"
              required
            />
            <input
              type="text"
              placeholder="Unit (kg / pack)"
              value={newItem.unit}
              onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
            />
            <input
              type="number"
              placeholder="Stock"
              value={newItem.stock}
              onChange={(e) => setNewItem({ ...newItem, stock: e.target.value })}
              min="0"
            />
            <input
              type="url"
              placeholder="Image URL (optional)"
              value={newItem.image}
              onChange={(e) => setNewItem({ ...newItem, image: e.target.value })}
            />
            <button type="submit" className="admin-create-btn">
              <Plus size={16} /> Add Product
            </button>
          </form>

          {/* Product Table */}
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="admin-prod-cell">
                        <img src={p.image} alt={p.name} className="admin-thumb" />
                        <span>{p.name}</span>
                      </div>
                    </td>
                    <td>{p.category}</td>
                    <td>
                      <button
                        type="button"
                        className="admin-price-btn"
                        onClick={() => handlePriceEdit(p)}
                        title="Click to edit price"
                      >
                        ₹{p.price} / {p.unit}
                      </button>
                    </td>
                    <td>
                      <span className={`admin-stock-pill${p.stock <= 5 ? ' low' : ''}`}>
                        {p.stock}
                      </span>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <button type="button" onClick={() => handleRestock(p, 10)}>+10</button>
                        <button type="button" onClick={() => handleRestock(p, -1)}>-1</button>
                        <button
                          type="button"
                          className="danger"
                          onClick={() => handleDeleteProduct(p)}
                          title="Delete product"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="admin-orders-list">
          {orders.length === 0 ? (
            <p className="admin-empty">No orders placed yet.</p>
          ) : (
            orders.map((order) => (
              <div key={order.id} className="admin-order-row">
                <div>
                  <strong>#{order.id.slice(0, 8).toUpperCase()}</strong>
                  <span className="admin-order-meta">
                    {order.customer?.name || 'Guest'} • ₹{order.total} • {order.payment?.method || 'UPI'}
                  </span>
                </div>
                <div className="admin-order-controls">
                  <PackageCheck size={16} className="stat-icon" />
                  <select
                    value={order.status || 'placed'}
                    onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                    ))}
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
