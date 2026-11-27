import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Package, Clock, CheckCircle2, ShoppingBag, CreditCard, Smartphone, Building2, Banknote, MapPin, Printer, RotateCcw, XCircle } from 'lucide-react'
import { getOrders, addToCart, cancelOrder } from '../api/api.js'
import './Orders.css'

const STATUS_STEPS = [
  { key: 'placed', label: 'Placed' },
  { key: 'packed', label: 'Packed' },
  { key: 'out_for_delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
]

export default function Orders({ onCartUpdate }) {
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [busyId, setBusyId] = useState(null)

  const handleReorder = async (order) => {
    if (busyId) return
    setBusyId(order.id)
    try {
      let addedCount = 0
      for (const item of order.items || []) {
        try {
          await addToCart(item.productId, item.quantity)
          addedCount += 1
        } catch {
          // skip items that are currently out of stock
        }
      }
      if (addedCount === 0) {
        alert('Sorry, those items are currently out of stock.')
      } else {
        onCartUpdate && (await onCartUpdate())
        navigate('/cart')
      }
    } finally {
      setBusyId(null)
    }
  }

  const handleCancelOrder = async (orderId) => {
    if (busyId || !window.confirm('Cancel this order and restore items to store inventory?')) return
    setBusyId(orderId)
    try {
      const updated = await cancelOrder(orderId)
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)))
    } catch (err) {
      alert(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const fetchOrders = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getOrders()
      setOrders(data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  if (loading) {
    return (
      <div className="orders-loading">
        <div className="orders-spinner" />
        <p>Retrieving your order history…</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="orders-error">
        <p>⚠️ {error}</p>
        <button onClick={fetchOrders} className="retry-btn">
          Retry
        </button>
      </div>
    )
  }

  return (
    <div className="orders-container">
      <div className="orders-header">
        <div>
          <div className="orders-badge">
            <Package size={14} /> Verified Receipts
          </div>
          <h1 className="orders-title">Your Order History</h1>
          <p className="orders-subtitle">
            All orders are dispatched from our local refrigerated distribution hub.
          </p>
        </div>

        <div className="orders-header-actions">
          {orders.length > 0 && (
            <button
              type="button"
              className="orders-print-btn"
              onClick={() => window.print()}
            >
              <Printer size={16} /> Print Receipts
            </button>
          )}
          <Link to="/" className="orders-shop-more-btn">
            <ShoppingBag size={16} /> Continue Shopping
          </Link>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="orders-empty-state">
          <div className="orders-empty-box">📦</div>
          <h2>No orders placed yet</h2>
          <p>Explore the fresh storefront and place your first order!</p>
          <Link to="/" className="start-shopping-cta">
            Start Shopping &rarr;
          </Link>
        </div>
      ) : (
        <div className="orders-grid">
          {orders.map((order, index) => {
            const date = new Date(order.createdAt).toLocaleString(undefined, {
              dateStyle: 'medium',
              timeStyle: 'short',
            })
            return (
              <motion.div
                key={order.id}
                className="order-card-modern"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <div className="order-top-bar">
                  <div className="order-id-block">
                    <span className="order-id-label">ORDER ID</span>
                    <span className="order-id-hash">
                      #{order.id.slice(0, 8).toUpperCase()}
                    </span>
                  </div>

                  <div className="order-date-block">
                    <Clock size={13} className="clock-icon" />
                    <span>{date}</span>
                  </div>

                  <div className={`order-status-badge ${order.status === 'cancelled' ? 'cancelled' : 'placed'}`}>
                    {order.status === 'cancelled' ? <XCircle size={13} /> : <CheckCircle2 size={13} />}
                    <span>{(order.status || 'placed').replace(/_/g, ' ')}</span>
                  </div>
                </div>

                {/* Live Fulfillment Timeline */}
                {order.status !== 'cancelled' && (
                  <div className="order-timeline">
                    {STATUS_STEPS.map((step, sIdx) => {
                      const currentIdx = Math.max(
                        0,
                        STATUS_STEPS.findIndex((s) => s.key === (order.status || 'placed'))
                      )
                      const done = sIdx <= currentIdx
                      return (
                        <div key={step.key} className={`timeline-step${done ? ' done' : ''}`}>
                          <span className="timeline-dot" />
                          <span className="timeline-label">{step.label}</span>
                        </div>
                      )
                    })}
                  </div>
                )}

                <div className="order-items-divider" />

                {/* Payment Gateway Metadata Tag */}
                <div className="order-payment-meta">
                  <div className="payment-status-pill">
                    {order.payment?.method === 'COD' ? (
                      <>
                        <Banknote size={13} className="pay-icon" />
                        <span>Pay on Delivery</span>
                      </>
                    ) : order.payment?.method === 'UPI' ? (
                      <>
                        <Smartphone size={13} className="pay-icon" />
                        <span>Paid via UPI</span>
                      </>
                    ) : order.payment?.method === 'NETBANKING' ? (
                      <>
                        <Building2 size={13} className="pay-icon" />
                        <span>Paid via Net Banking</span>
                      </>
                    ) : (
                      <>
                        <CreditCard size={13} className="pay-icon" />
                        <span>Paid via Card</span>
                      </>
                    )}
                  </div>

                  {order.payment?.transactionId && (
                    <div className="order-txn-id">
                      <span>Txn:</span>
                      <code>{order.payment.transactionId}</code>
                    </div>
                  )}

                  {order.customer?.address && (
                    <div className="order-customer-snippet">
                      <MapPin size={12} />
                      <span>{order.customer.name} • {order.customer.city || 'Bengaluru'}</span>
                    </div>
                  )}
                </div>

                <div className="order-items-table">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="order-row">
                      <div className="order-item-left">
                        <span className="order-dot">•</span>
                        <span className="order-item-title">{item.name}</span>
                        <span className="order-item-multiplier">
                          × {item.quantity}
                        </span>
                      </div>
                      <span className="order-item-line-total">
                        ₹{(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="order-bottom-bar">
                  <div className="order-delivery-tag">
                    <span>⚡ {order.deliverySlot || 'Contactless Express Delivery'}</span>
                    {order.discount > 0 && (
                      <span className="order-discount-chip">
                        🏷️ {order.promoCode || 'PROMO'}: -₹{order.discount}
                      </span>
                    )}
                  </div>
                  <div className="order-bottom-right">
                    <div className="order-action-btns">
                      {order.status !== 'cancelled' && order.status !== 'delivered' && (
                        <button
                          type="button"
                          className="order-cancel-btn"
                          onClick={() => handleCancelOrder(order.id)}
                          disabled={busyId === order.id}
                        >
                          <XCircle size={14} /> Cancel
                        </button>
                      )}
                      <button
                        type="button"
                        className="order-reorder-btn"
                        onClick={() => handleReorder(order)}
                        disabled={busyId === order.id}
                      >
                        <RotateCcw size={14} /> {busyId === order.id ? 'Adding…' : 'Reorder'}
                      </button>
                    </div>
                    <div className="order-grand-total">
                      <span className="total-label">Total Paid:</span>
                      <span className="total-amount">₹{order.total}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
