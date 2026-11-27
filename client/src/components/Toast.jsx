import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, ShoppingBag, Sparkles, X } from 'lucide-react'
import './Toast.css'

export default function Toast({ toasts = [], onDismiss, onOpenCart }) {
  return (
    <div className="toast-container">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            className={`toast-item ${toast.type || 'success'}`}
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ type: 'spring', damping: 20, stiffness: 250 }}
            layout
          >
            <div className="toast-icon-wrap">
              {toast.type === 'order' ? (
                <Sparkles size={18} className="toast-icon sparkle" />
              ) : (
                <CheckCircle2 size={18} className="toast-icon check" />
              )}
            </div>

            <div className="toast-content">
              <h4 className="toast-title">{toast.title}</h4>
              {toast.message && <p className="toast-message">{toast.message}</p>}
            </div>

            {toast.showCartAction && (
              <button
                className="toast-action-btn"
                onClick={() => {
                  onDismiss && onDismiss(toast.id)
                  onOpenCart && onOpenCart()
                }}
              >
                <ShoppingBag size={14} /> View Cart
              </button>
            )}

            <button
              className="toast-dismiss-btn"
              onClick={() => onDismiss && onDismiss(toast.id)}
            >
              <X size={15} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
