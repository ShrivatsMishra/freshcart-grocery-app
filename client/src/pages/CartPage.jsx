import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, ShoppingBag, Trash2, ArrowRight, Sparkles, ShieldCheck, CreditCard } from 'lucide-react'
import { getCart, getProduct, clearCart } from '../api/api.js'
import CartItem from '../components/CartItem.jsx'
import PaymentModal from '../components/PaymentModal.jsx'
import './CartPage.css'

export default function CartPage({ onCartUpdate, onOpenDrawer }) {
  const navigate = useNavigate()
  const [cartItems, setCartItems] = useState([])
  const [products, setProducts] = useState({})
  const [loading, setLoading] = useState(true)
  const [isPaymentOpen, setIsPaymentOpen] = useState(false)
  const [error, setError] = useState(null)

  const fetchCart = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const cart = await getCart()
      setCartItems(cart.items || [])
      const productMap = {}
      await Promise.all(
        (cart.items || []).map(async (item) => {
          const p = await getProduct(item.productId)
          productMap[item.productId] = p
        })
      )
      setProducts(productMap)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCart()
  }, [fetchCart])

  const handleCartUpdate = () => {
    fetchCart()
    onCartUpdate && onCartUpdate()
  }

  const total = cartItems.reduce((sum, item) => {
    const p = products[item.productId]
    return sum + (p ? p.price * item.quantity : 0)
  }, 0)

  const handlePlaceOrder = () => {
    if (cartItems.length === 0) return
    setIsPaymentOpen(true)
  }

  const handlePaymentSuccess = () => {
    setIsPaymentOpen(false)
    handleCartUpdate()
    navigate('/orders')
  }

  const handleClearCart = async () => {
    if (!window.confirm('Clear all items from your cart?')) return
    try {
      await clearCart()
      handleCartUpdate()
    } catch (err) {
      alert(err.message)
    }
  }

  const freeThreshold = 499
  const progress = Math.min(100, (total / freeThreshold) * 100)

  if (loading) {
    return (
      <div className="cart-page-loading">
        <div className="cart-spinner" />
        <p>Gathering fresh cart details…</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="cart-page-error">
        <p>⚠️ {error}</p>
        <button onClick={fetchCart} className="retry-btn">
          Retry
        </button>
      </div>
    )
  }

  return (
    <div className="cart-page-container">
      <div className="cart-page-top">
        <Link to="/" className="back-link">
          <ArrowLeft size={16} /> Back to Market
        </Link>
        {cartItems.length > 0 && (
          <button className="clear-cart-pro-btn" onClick={handleClearCart}>
            <Trash2 size={15} /> Clear All Items
          </button>
        )}
      </div>

      <h1 className="cart-page-title">Shopping Cart</h1>

      {cartItems.length === 0 ? (
        <div className="cart-page-empty">
          <div className="empty-cart-icon">🧺</div>
          <h2>Your grocery basket is empty</h2>
          <p>Browse our farm-fresh catalog to fill your pantry.</p>
          <Link to="/" className="explore-store-btn">
            Explore Store &rarr;
          </Link>
        </div>
      ) : (
        <div className="cart-page-grid">
          {/* Items list */}
          <div className="cart-items-column">
            {/* Free shipping bar */}
            <div className="cart-shipping-banner">
              <div className="shipping-text">
                <Sparkles size={16} className="gold-star" />
                {total >= freeThreshold ? (
                  <span>
                    <strong>Free Delivery Unlocked!</strong> Your order qualifies for free contactless shipping.
                  </span>
                ) : (
                  <span>
                    Add <strong>₹{(freeThreshold - total)}</strong> more for <strong>Free Express Delivery</strong>
                  </span>
                )}
              </div>
              <div className="shipping-bar-track">
                <div
                  className="shipping-bar-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="cart-items-stack">
              {cartItems.map((item) =>
                products[item.productId] ? (
                  <CartItem
                    key={item.productId}
                    item={item}
                    product={products[item.productId]}
                    onCartUpdate={handleCartUpdate}
                  />
                ) : null
              )}
            </div>
          </div>

          {/* Checkout Summary Box */}
          <div className="cart-summary-box">
            <h3 className="summary-box-title">Order Summary</h3>

            <div className="summary-list">
              {cartItems.map((item) => {
                const p = products[item.productId]
                if (!p) return null
                return (
                  <div key={item.productId} className="summary-item-line">
                    <span className="summary-name">
                      {p.name} <span className="summary-multiplier">× {item.quantity}</span>
                    </span>
                    <span className="summary-price">
                      ₹{(p.price * item.quantity)}
                    </span>
                  </div>
                )
              })}
            </div>

            <div className="summary-divider" />

            <div className="summary-line">
              <span>Subtotal</span>
              <span>₹{total}</span>
            </div>
            <div className="summary-line">
              <span>Delivery Fee</span>
              <span>
                {total >= freeThreshold ? (
                  <span className="free-badge">FREE</span>
                ) : (
                  '₹40'
                )}
              </span>
            </div>

            <div className="summary-divider" />

            <div className="summary-total-line">
              <span>Total Amount</span>
              <span className="grand-total">
                ₹{(total + (total >= freeThreshold ? 0 : 40))}
              </span>
            </div>

            <button
              className="checkout-action-btn"
              onClick={handlePlaceOrder}
            >
              <CreditCard size={18} />
              <span>Proceed to Payment</span>
              <ArrowRight size={18} />
            </button>

            <div className="summary-assurance">
              <ShieldCheck size={16} className="shield-icon" />
              <span>Contactless Delivery • Freshness Guaranteed</span>
            </div>
          </div>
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
    </div>
  )
}
