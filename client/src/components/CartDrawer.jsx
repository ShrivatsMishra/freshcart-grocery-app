import React, { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Trash2, ShoppingBag, ArrowRight, Sparkles, CheckCircle2, CreditCard } from 'lucide-react'
import { getCart, getProduct, clearCart, updateCartItem, removeFromCart } from '../api/api.js'
import PaymentModal from './PaymentModal.jsx'
import './CartDrawer.css'

export default function CartDrawer({ isOpen, onClose, onCartUpdate, onOrderPlaced }) {
  const [cartItems, setCartItems] = useState([])
  const [products, setProducts] = useState({})
  const [loading, setLoading] = useState(false)
  const [isPaymentOpen, setIsPaymentOpen] = useState(false)
  const [error, setError] = useState(null)

  const fetchCartData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const cart = await getCart()
      setCartItems(cart.items || [])
      const map = {}
      await Promise.all(
        (cart.items || []).map(async (item) => {
          const p = await getProduct(item.productId)
          map[item.productId] = p
        })
      )
      setProducts(map)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (isOpen) {
      fetchCartData()
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'auto'
    }
    return () => {
      document.body.style.overflow = 'auto'
    }
  }, [isOpen, fetchCartData])

  const total = cartItems.reduce((sum, item) => {
    const p = products[item.productId]
    return sum + (p ? p.price * item.quantity : 0)
  }, 0)

  const handleQtyChange = async (productId, newQty, stock) => {
    if (newQty < 1 || newQty > stock) return
    try {
      await updateCartItem(productId, newQty)
      fetchCartData()
      onCartUpdate && onCartUpdate()
    } catch (err) {
      alert(err.message)
    }
  }

  const handleRemove = async (productId) => {
    try {
      await removeFromCart(productId)
      fetchCartData()
      onCartUpdate && onCartUpdate()
    } catch (err) {
      alert(err.message)
    }
  }

  const handleClear = async () => {
    if (!window.confirm('Clear all items from your cart?')) return
    try {
      await clearCart()
      fetchCartData()
      onCartUpdate && onCartUpdate()
    } catch (err) {
      alert(err.message)
    }
  }

  const handleCheckout = () => {
    if (cartItems.length === 0) return
    setIsPaymentOpen(true)
  }

  const handlePaymentSuccess = (order) => {
    setIsPaymentOpen(false)
    fetchCartData()
    onCartUpdate && onCartUpdate()
    onClose && onClose()
    onOrderPlaced && onOrderPlaced(order)
  }

  const freeDeliveryThreshold = 499
  const progressToFree = Math.min(100, (total / freeDeliveryThreshold) * 100)

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="cart-drawer-overlay" onClick={onClose}>
          <motion.div
            className="cart-drawer-panel"
            onClick={(e) => e.stopPropagation()}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
          >
            {/* Drawer Header */}
            <div className="drawer-header">
              <div className="drawer-header-left">
                <ShoppingBag size={20} className="drawer-cart-icon" />
                <h2 className="drawer-title">Shopping Cart</h2>
                <span className="drawer-item-count">
                  {cartItems.reduce((acc, i) => acc + i.quantity, 0)}
                </span>
              </div>

              <div className="drawer-header-actions">
                {cartItems.length > 0 && (
                  <button className="drawer-clear-btn" onClick={handleClear} title="Clear cart">
                    Clear
                  </button>
                )}
                <button className="drawer-close-btn" onClick={onClose} title="Close drawer">
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Delivery Progress Bar */}
            <div className="free-delivery-bar">
              <div className="free-delivery-text">
                <Sparkles size={14} className="sparkle-icon" />
                {total >= freeDeliveryThreshold ? (
                  <span>
                    <strong>Free Delivery Unlocked!</strong> Instant delivery on us.
                  </span>
                ) : (
                  <span>
                    Add <strong>₹{(freeDeliveryThreshold - total)}</strong> more for <strong>Free Delivery</strong>
                  </span>
                )}
              </div>
              <div className="delivery-track">
                <div
                  className="delivery-fill"
                  style={{ width: `${progressToFree}%` }}
                />
              </div>
            </div>

            {/* Drawer Body Items */}
            <div className="drawer-items-list">
              {loading && cartItems.length === 0 ? (
                <div className="drawer-loading">
                  <div className="drawer-spinner" />
                  <p>Loading fresh items…</p>
                </div>
              ) : cartItems.length === 0 ? (
                <div className="drawer-empty-state">
                  <div className="drawer-empty-icon">🧺</div>
                  <h3>Your cart is empty</h3>
                  <p>Explore farm-fresh produce and artisanal groceries to fill your basket.</p>
                  <button className="drawer-shop-btn" onClick={onClose}>
                    Explore Store &rarr;
                  </button>
                </div>
              ) : (
                cartItems.map((item) => {
                  const p = products[item.productId]
                  if (!p) return null
                  const subtotal = (p.price * item.quantity)
                  return (
                    <motion.div
                      key={item.productId}
                      className="drawer-item-card"
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                    >
                      <img
                        src={p.image}
                        alt={p.name}
                        className="drawer-item-img"
                        onError={(e) => {
                          e.currentTarget.onerror = null
                          e.currentTarget.src =
                            'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80'
                        }}
                      />

                      <div className="drawer-item-info">
                        <span className="drawer-item-cat">{p.category}</span>
                        <h4 className="drawer-item-name">{p.name}</h4>
                        <span className="drawer-item-price">₹{p.price} / {p.unit}</span>
                      </div>

                      <div className="drawer-item-controls">
                        <div className="drawer-stepper">
                          <button
                            className="d-step-btn"
                            onClick={() => handleQtyChange(p.id, item.quantity - 1, p.stock)}
                            disabled={item.quantity <= 1}
                          >−</button>
                          <span className="d-step-qty">{item.quantity}</span>
                          <button
                            className="d-step-btn"
                            onClick={() => handleQtyChange(p.id, item.quantity + 1, p.stock)}
                            disabled={item.quantity >= p.stock}
                          >+</button>
                        </div>

                        <span className="drawer-item-subtotal">₹{subtotal}</span>

                        <button
                          className="drawer-remove-item"
                          onClick={() => handleRemove(p.id)}
                          title="Remove item"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </motion.div>
                  )
                })
              )}
            </div>

            {/* Drawer Footer & Checkout */}
            {cartItems.length > 0 && (
              <div className="drawer-footer">
                <div className="drawer-subtotal-row">
                  <span>Subtotal</span>
                  <span className="drawer-subtotal-val">₹{total}</span>
                </div>
                <div className="drawer-subtotal-row">
                  <span>Delivery</span>
                  <span className="drawer-shipping-val">
                    {total >= freeDeliveryThreshold ? (
                      <span className="free-tag">FREE</span>
                    ) : (
                      '₹40'
                    )}
                  </span>
                </div>

                <div className="drawer-total-divider" />

                <div className="drawer-total-row">
                  <span>Estimated Total</span>
                  <span className="drawer-total-val">
                    ₹{(total + (total >= freeDeliveryThreshold ? 0 : 40))}
                  </span>
                </div>

                <button
                  className="drawer-checkout-btn"
                  onClick={handleCheckout}
                >
                  <CreditCard size={18} />
                  <span>Proceed to Payment</span>
                  <ArrowRight size={18} />
                </button>

                <p className="drawer-guarantee-note">
                  <CheckCircle2 size={13} className="note-check" /> 100% Contactless & Guaranteed Freshness
                </p>
              </div>
            )}
          </motion.div>
        </div>
      )}

      {/* Secure Payment Gateway Modal */}
      <PaymentModal
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
        items={cartItems}
        products={products}
        subtotal={total}
        onSuccess={handlePaymentSuccess}
      />
    </AnimatePresence>
  )
}
