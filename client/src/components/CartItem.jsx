import React from 'react'
import { Trash2, Plus, Minus } from 'lucide-react'
import { updateCartItem, removeFromCart } from '../api/api.js'
import './CartItem.css'

export default function CartItem({ item, product, onCartUpdate }) {
  const subtotal = (product.price * item.quantity).toFixed(2)

  const handleQtyChange = async (newQty) => {
    if (newQty < 1 || newQty > product.stock) return
    try {
      await updateCartItem(item.productId, newQty)
      onCartUpdate && onCartUpdate()
    } catch (err) {
      alert(err.message)
    }
  }

  const handleRemove = async () => {
    try {
      await removeFromCart(item.productId)
      onCartUpdate && onCartUpdate()
    } catch (err) {
      alert(err.message)
    }
  }

  const fallback = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80'

  return (
    <div className="cart-item-card-pro">
      <img
        src={product.image || fallback}
        alt={product.name}
        className="cart-item-img-pro"
        onError={(e) => {
          e.currentTarget.onerror = null
          e.currentTarget.src = fallback
        }}
      />

      <div className="cart-item-info-pro">
        <span className="cart-item-cat-pro">{product.category}</span>
        <h4 className="cart-item-title-pro">{product.name}</h4>
        <p className="cart-item-unit-price-pro">
          ₹{product.price} per {product.unit}
        </p>
      </div>

      <div className="cart-item-right-pro">
        <div className="cart-item-stepper-pro">
          <button
            className="pro-step-btn"
            onClick={() => handleQtyChange(item.quantity - 1)}
            disabled={item.quantity <= 1}
          >
            <Minus size={13} />
          </button>
          <span className="pro-step-val">{item.quantity}</span>
          <button
            className="pro-step-btn"
            onClick={() => handleQtyChange(item.quantity + 1)}
            disabled={item.quantity >= product.stock}
          >
            <Plus size={13} />
          </button>
        </div>

        <span className="cart-item-subtotal-pro">₹{subtotal}</span>

        <button
          className="cart-item-del-btn-pro"
          onClick={handleRemove}
          title="Remove from cart"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  )
}
