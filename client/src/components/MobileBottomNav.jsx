import React from 'react'
import { NavLink } from 'react-router-dom'
import { Home, ShoppingBag, Package, SlidersHorizontal } from 'lucide-react'
import './MobileBottomNav.css'

export default function MobileBottomNav({ cartCount = 0, onOpenCart }) {
  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile Navigation">
      <NavLink to="/" end className={({ isActive }) => `mbn-item${isActive ? ' active' : ''}`}>
        <Home size={18} />
        <span>Market</span>
      </NavLink>

      <button type="button" className="mbn-item" onClick={onOpenCart}>
        <div className="mbn-icon-wrap">
          <ShoppingBag size={18} />
          {cartCount > 0 && <span className="mbn-badge">{cartCount}</span>}
        </div>
        <span>Cart</span>
      </button>

      <NavLink to="/orders" className={({ isActive }) => `mbn-item${isActive ? ' active' : ''}`}>
        <Package size={18} />
        <span>Orders</span>
      </NavLink>

      <NavLink to="/admin" className={({ isActive }) => `mbn-item${isActive ? ' active' : ''}`}>
        <SlidersHorizontal size={18} />
        <span>Admin</span>
      </NavLink>
    </nav>
  )
}
