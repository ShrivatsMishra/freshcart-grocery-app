import React, { useRef, useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Sparkles, ShieldCheck, Heart, Plus, Minus } from 'lucide-react'
import './QuickInspectModal.css'

export default function QuickInspectModal({
  product,
  isOpen,
  onClose,
  cartQty = 0,
  onAddToCart,
  onUpdateCartQty,
}) {
  const [loading, setLoading] = useState(false)
  const imgRef = useRef(null)

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'auto'
    }
  }, [isOpen, onClose])

  if (!isOpen || !product) return null

  const isOutOfStock = product.stock === 0

  const handleInitialAdd = async () => {
    if (isOutOfStock || loading) return
    setLoading(true)
    const rect = imgRef.current ? imgRef.current.getBoundingClientRect() : null
    try {
      if (onAddToCart) {
        await onAddToCart(product, 1, rect)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleDecrement = async () => {
    if (loading) return
    setLoading(true)
    try {
      if (onUpdateCartQty) {
        await onUpdateCartQty(product, cartQty - 1)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleIncrement = async () => {
    if (loading || cartQty >= product.stock) return
    setLoading(true)
    const rect = imgRef.current ? imgRef.current.getBoundingClientRect() : null
    try {
      if (onUpdateCartQty) {
        await onUpdateCartQty(product, cartQty + 1, rect)
      }
    } finally {
      setLoading(false)
    }
  }

  // Nutritional Mock Highlights tailored to category
  const nutrition = {
    Fruits: { cal: '65 kcal', vit: 'Vitamin C 45%', fresh: 'Picked 24h ago' },
    Vegetables: { cal: '35 kcal', vit: 'Iron & Fiber 30%', fresh: 'Hydroponic Farm' },
    Dairy: { cal: '140 kcal', vit: 'Calcium 28%', fresh: 'Grass-fed Organic' },
    Bakery: { cal: '190 kcal', vit: 'Whole Grain 15%', fresh: 'Baked Today 5:00 AM' },
    Beverages: { cal: '80 kcal', vit: 'Electrolytes 20%', fresh: 'Cold-Pressed' },
    Snacks: { cal: '160 kcal', vit: 'Protein 6g', fresh: 'Small Batch Roasted' },
  }[product.category] || { cal: '95 kcal', vit: 'Natural Minerals', fresh: 'Certified Fresh' }

  return (
    <AnimatePresence>
      <div className="inspect-overlay" onClick={onClose}>
        <motion.div
          className="inspect-modal"
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.24, ease: 'easeOut' }}
        >
          {/* Header */}
          <div className="inspect-header">
            <div className="inspect-badge-wrap">
              <span className="inspect-category-chip">{product.category}</span>
              <span className="inspect-fresh-chip">
                <Sparkles size={13} /> {nutrition.fresh}
              </span>
            </div>
            <button className="inspect-close-btn" onClick={onClose} title="Close">
              <X size={20} />
            </button>
          </div>

          <div className="inspect-body">
            {/* Visual Panel - Clean Product Photograph */}
            <div className="inspect-photo-pane">
              <div className="inspect-photo-display">
                <img
                  ref={imgRef}
                  src={product.image}
                  alt={product.name}
                  className="inspect-photo-main"
                />
                <div className="inspect-photo-vignette" />
              </div>
            </div>

            {/* Info Column */}
            <div className="inspect-details-pane">
              <h2 className="inspect-title">{product.name}</h2>
              <div className="inspect-price-row">
                <span className="inspect-price">₹{product.price}</span>
                <span className="inspect-unit">per {product.unit}</span>
              </div>

              {/* Status & Trust Badges */}
              <div className="inspect-trust-grid">
                <div className="trust-card">
                  <ShieldCheck size={18} className="trust-icon" />
                  <div>
                    <h4>Quality Guarantee</h4>
                    <p>100% Organic & Non-GMO</p>
                  </div>
                </div>
                <div className="trust-card">
                  <Heart size={18} className="trust-icon" />
                  <div>
                    <h4>Nutrition Value</h4>
                    <p>{nutrition.cal} • {nutrition.vit}</p>
                  </div>
                </div>
              </div>

              {/* Inventory state - Clean status without showing quantity numbers */}
              <div className="inspect-stock-status">
                {isOutOfStock ? (
                  <span className="stock-pill out">⚠️ Out of Stock</span>
                ) : (
                  <span className="stock-pill ok">✓ In Stock</span>
                )}
              </div>

              {/* Bottom Actions: Unadded ("Add to Cart") vs In-Cart Stepper ("- N +") */}
              {!isOutOfStock && (
                <div className="inspect-actions-container">
                  <AnimatePresence mode="wait">
                    {cartQty === 0 ? (
                      /* Clean Add button when not in cart (no +1 shown) */
                      <motion.button
                        key="inspect-initial-add"
                        className="inspect-initial-add-btn"
                        onClick={handleInitialAdd}
                        disabled={loading}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.16 }}
                      >
                        <Plus size={18} />
                        <span>{loading ? 'Adding…' : `Add to Cart • ₹${product.price}`}</span>
                      </motion.button>
                    ) : (
                      /* Dynamic Stepper only once item is added */
                      <motion.div
                        key="inspect-active-stepper"
                        className="inspect-active-stepper"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.16 }}
                      >
                        <button
                          className="inspect-stepper-btn minus"
                          onClick={handleDecrement}
                          disabled={loading}
                          title={cartQty === 1 ? 'Remove from cart' : 'Decrease quantity'}
                        >
                          <Minus size={16} />
                        </button>

                        <div className="inspect-stepper-center">
                          <span className="inspect-stepper-qty">{cartQty} in cart</span>
                          <span className="inspect-stepper-subtotal">₹{product.price * cartQty}</span>
                        </div>

                        <button
                          className="inspect-stepper-btn plus"
                          onClick={handleIncrement}
                          disabled={loading || cartQty >= product.stock}
                          title="Increase quantity"
                        >
                          <Plus size={16} />
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
