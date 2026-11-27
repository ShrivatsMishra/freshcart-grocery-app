import React, { useState, useEffect, useCallback } from 'react'
import { Routes, Route, useNavigate } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Home from './pages/Home.jsx'
import CartPage from './pages/CartPage.jsx'
import Orders from './pages/Orders.jsx'
import Admin from './pages/Admin.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import MobileBottomNav from './components/MobileBottomNav.jsx'
import Toast from './components/Toast.jsx'
import FlyingCartAnimation from './components/FlyingCartAnimation.jsx'
import { getCart, addToCart, updateCartItem, removeFromCart } from './api/api.js'
import './App.css'

export default function App() {
  const [cartCount, setCartCount] = useState(0)
  const [cartMap, setCartMap] = useState({})
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [toasts, setToasts] = useState([])
  const [flyingItems, setFlyingItems] = useState([])
  const navigate = useNavigate()

  const refreshCartData = useCallback(async () => {
    try {
      const cart = await getCart()
      const items = cart.items || []
      const count = items.reduce((sum, item) => sum + item.quantity, 0)
      setCartCount(count)

      const map = {}
      items.forEach((item) => {
        map[item.productId] = item.quantity
      })
      setCartMap(map)
    } catch (err) {
      console.error('Failed to fetch cart:', err)
    }
  }, [])

  useEffect(() => {
    refreshCartData()
  }, [refreshCartData])

  const addToast = (toast) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 5)
    setToasts((prev) => [...prev, { id, ...toast }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4500)
  }

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }

  // Spatial drop-in animation trigger
  const triggerFlyAnimation = (product, startRect) => {
    if (!startRect) return
    const cartTarget = document.querySelector('.cart-trigger-icon-wrap')
    const targetRect = cartTarget
      ? cartTarget.getBoundingClientRect()
      : { left: window.innerWidth - 70, top: 22 }

    const id = Date.now() + Math.random().toString(36).substring(2, 6)
    setFlyingItems((prev) => [
      ...prev,
      {
        id,
        image: product.image,
        name: product.name,
        startX: startRect.left + startRect.width / 2 - 25,
        startY: startRect.top + startRect.height / 2 - 25,
        startWidth: 50,
        startHeight: 50,
        targetX: targetRect.left,
        targetY: targetRect.top,
      },
    ])

    setTimeout(() => {
      setFlyingItems((prev) => prev.filter((item) => item.id !== id))
    }, 750)
  }

  // Handle adding an item from 0 to 1
  const handleAddToCart = async (product, qty = 1, startRect = null) => {
    try {
      await addToCart(product.id, qty)
      await refreshCartData()

      if (startRect) {
        triggerFlyAnimation(product, startRect)
      }

      addToast({
        title: `Added to Cart`,
        message: `${product.name} (₹${product.price}) added to your basket`,
        showCartAction: true,
      })
    } catch (err) {
      alert(err.message)
    }
  }

  // Handle quantity adjustment in stepper
  const handleUpdateCartQty = async (product, newQty, startRect = null) => {
    try {
      if (newQty <= 0) {
        await removeFromCart(product.id)
        await refreshCartData()
      } else {
        await updateCartItem(product.id, newQty)
        await refreshCartData()

        if (startRect) {
          triggerFlyAnimation(product, startRect)
        }
      }
    } catch (err) {
      alert(err.message)
    }
  }

  const handleOrderPlaced = (order) => {
    refreshCartData()
    addToast({
      type: 'order',
      title: `🎉 Order Confirmed!`,
      message: `Order #${(order?.id || '').slice(0, 8).toUpperCase()} placed. Total: ₹${order?.total}. Dispatching soon.`,
    })
    navigate('/orders')
  }

  return (
    <div className="app-layout">
      {/* Frosted Glass Sticky Navbar */}
      <Navbar
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Main Content Area */}
      <main className="app-main-content">
        <Routes>
          <Route
            path="/"
            element={
              <Home
                cartMap={cartMap}
                onAddToCart={handleAddToCart}
                onUpdateCartQty={handleUpdateCartQty}
                onCartRefresh={refreshCartData}
              />
            }
          />
          <Route
            path="/cart"
            element={
              <CartPage
                onCartUpdate={refreshCartData}
                onOpenDrawer={() => setIsCartOpen(true)}
              />
            }
          />
          <Route path="/orders" element={<Orders onCartUpdate={refreshCartData} />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </main>

      <MobileBottomNav cartCount={cartCount} onOpenCart={() => setIsCartOpen(true)} />

      {/* Slide-over Glassmorphic Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onCartUpdate={refreshCartData}
        onOrderPlaced={handleOrderPlaced}
      />

      {/* Spatial Drop-In Flying Items Portal */}
      <FlyingCartAnimation flyingItems={flyingItems} />

      {/* Toast Notification Container */}
      <Toast
        toasts={toasts}
        onDismiss={dismissToast}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Minimal Footer (No 3D text) */}
      <footer className="app-footer">
        <div className="footer-container">
          <p className="footer-brand">
            🌿 <strong>FreshCart</strong> • Artisanal Farm-Fresh Grocery Market
          </p>
          <p className="footer-copy">
            Crafted with React 18, spatial motion & Express. Real-time inventory tracking.
          </p>
        </div>
      </footer>
    </div>
  )
}
