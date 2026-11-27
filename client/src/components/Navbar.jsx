import React, { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ShoppingBag, Package, Home, SlidersHorizontal } from 'lucide-react'
import './Navbar.css'

export default function Navbar({ cartCount = 0, onOpenCart }) {
  const [bouncing, setBouncing] = useState(false)

  useEffect(() => {
    if (cartCount > 0) {
      setBouncing(true)
      const timer = setTimeout(() => setBouncing(false), 500)
      return () => clearTimeout(timer)
    }
  }, [cartCount])

  return (
    <header className="navbar-glass">
      <div className="navbar-container">
        {/* Brand */}
        <Link to="/" className="navbar-brand">
          <div className="brand-logo-badge">
            <span className="brand-leaf">🌿</span>
          </div>
          <div className="brand-text-block">
            <span className="brand-title">FreshCart</span>
            <span className="brand-tagline">Artisanal Grocery Market</span>
          </div>
        </Link>

        {/* Navigation Tabs */}
        <nav className="navbar-menu">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <Home size={16} />
            <span>Market</span>
          </NavLink>

          <NavLink
            to="/orders"
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <Package size={16} />
            <span>Orders</span>
          </NavLink>

          <NavLink
            to="/admin"
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <SlidersHorizontal size={16} />
            <span>Admin</span>
          </NavLink>

          {/* Quick Cart Drawer Trigger / Link */}
          <button
            className="nav-cart-trigger"
            onClick={onOpenCart}
            title="Open Cart Drawer"
          >
            <div className="cart-trigger-icon-wrap">
              <ShoppingBag size={18} />
              {cartCount > 0 && (
                <motion.span
                  className="cart-live-badge"
                  animate={bouncing ? { scale: [1, 1.45, 1], y: [0, -3, 0] } : {}}
                  transition={{ duration: 0.35 }}
                >
                  {cartCount}
                </motion.span>
              )}
            </div>
            <span className="cart-trigger-label">Cart</span>
          </button>
        </nav>
      </div>
    </header>
  )
}
