import React, { useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from 'framer-motion'
import { Eye, Plus, Minus, Sparkles, Heart } from 'lucide-react'
import './ProductCard.css'

export default function ProductCard({
  product,
  cartQty = 0,
  isSaved = false,
  onToggleSave,
  onAddToCart,
  onUpdateCartQty,
  onQuickInspect,
}) {
  const [loading, setLoading] = useState(false)
  const cardRef = useRef(null)
  const imgRef = useRef(null)

  // Spatial tilt physics using Framer Motion springs
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  const springConfig = { damping: 22, stiffness: 220 }
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [8, -8]), springConfig)
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-8, 8]), springConfig)

  const handleMouseMove = (e) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    mouseX.set(x)
    mouseY.set(y)
  }

  const handleMouseLeave = () => {
    mouseX.set(0)
    mouseY.set(0)
  }

  const isOutOfStock = product.stock === 0

  // Handle first "Add" click
  const handleInitialAdd = async (e) => {
    e.stopPropagation()
    if (isOutOfStock || loading) return
    setLoading(true)

    // Capture starting rect for spatial drop-in animation
    const rect = imgRef.current
      ? imgRef.current.getBoundingClientRect()
      : cardRef.current.getBoundingClientRect()

    try {
      if (onAddToCart) {
        await onAddToCart(product, 1, rect)
      }
    } finally {
      setLoading(false)
    }
  }

  // Handle decrement in stepper
  const handleDecrement = async (e) => {
    e.stopPropagation()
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

  // Handle increment in stepper
  const handleIncrement = async (e) => {
    e.stopPropagation()
    if (loading || cartQty >= product.stock) return
    setLoading(true)

    const rect = imgRef.current
      ? imgRef.current.getBoundingClientRect()
      : cardRef.current.getBoundingClientRect()

    try {
      if (onUpdateCartQty) {
        await onUpdateCartQty(product, cartQty + 1, rect)
      }
    } finally {
      setLoading(false)
    }
  }

  const fallbackImg = `https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80`

  return (
    <motion.div
      ref={cardRef}
      className={`product-card-spatial${isOutOfStock ? ' out-of-stock' : ''}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX,
        rotateY,
        transformStyle: 'preserve-3d',
      }}
      whileHover={{ scale: 1.025, z: 20 }}
      transition={{ duration: 0.2 }}
    >
      {/* Ambient background glow */}
      <div className="card-ambient-glow" />

      {/* Image Container */}
      <div className="card-image-wrap">
        <img
          ref={imgRef}
          src={product.image || fallbackImg}
          alt={product.name}
          className="card-image"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null
            e.currentTarget.src = fallbackImg
          }}
        />

        {/* Wishlist Heart Button */}
        {onToggleSave && (
          <button
            className={`card-wishlist-btn${isSaved ? ' saved' : ''}`}
            onClick={(e) => {
              e.stopPropagation()
              onToggleSave(product.id)
            }}
            title={isSaved ? 'Remove from Saved' : 'Save item'}
            aria-label={isSaved ? 'Remove from Saved' : 'Save item'}
          >
            <Heart size={15} fill={isSaved ? 'currentColor' : 'none'} />
          </button>
        )}

        {/* Quick Inspect Button */}
        <button
          className="card-inspect-btn"
          onClick={() => onQuickInspect && onQuickInspect(product)}
          title="Quick Inspect"
        >
          <Eye size={13} /> Quick View
        </button>

        {/* Stock / Fresh Tags */}
        <div className="card-tags-overlay">
          {isOutOfStock ? (
            <span className="badge-status out">Out of Stock</span>
          ) : product.stock <= 5 ? (
            <span className="badge-status low">Only {product.stock} left</span>
          ) : (
            <span className="badge-status fresh">
              <Sparkles size={11} /> Farm Fresh
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="card-content">
        <div className="card-header-row">
          <span className="card-category-label">{product.category}</span>
          <span className="card-unit-label">per {product.unit}</span>
        </div>

        <h3
          className="card-name"
          onClick={() => onQuickInspect && onQuickInspect(product)}
        >
          {product.name}
        </h3>

        <div className="card-price-row">
          <div className="card-price-block">
            <span className="card-currency">₹</span>
            <span className="card-amount">{product.price}</span>
          </div>

          <button
            className="card-quick-inspect-link"
            onClick={() => onQuickInspect && onQuickInspect(product)}
            title="Inspect item details"
          >
            Details &rarr;
          </button>
        </div>

        {/* Bottom Actions: Unadded ("Add") vs Added Stepper ("- N +") */}
        {!isOutOfStock && (
          <div className="card-actions-row">
            <AnimatePresence mode="wait">
              {cartQty === 0 ? (
                /* Clean "Add" button when not in cart */
                <motion.button
                  key="add-btn"
                  className="card-add-initial-btn"
                  onClick={handleInitialAdd}
                  disabled={loading}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.16 }}
                >
                  <Plus size={16} />
                  <span>Add to Cart</span>
                </motion.button>
              ) : (
                /* Dynamic Stepper reflecting exact cart quantity */
                <motion.div
                  key="stepper-active"
                  className="card-active-stepper"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.16 }}
                >
                  <button
                    className="stepper-action-btn minus"
                    onClick={handleDecrement}
                    disabled={loading}
                    title={cartQty === 1 ? 'Remove from cart' : 'Decrease quantity'}
                  >
                    <Minus size={14} />
                  </button>

                  <span className="stepper-active-qty">{cartQty}</span>

                  <button
                    className="stepper-action-btn plus"
                    onClick={handleIncrement}
                    disabled={loading || cartQty >= product.stock}
                    title="Increase quantity"
                  >
                    <Plus size={14} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </motion.div>
  )
}
