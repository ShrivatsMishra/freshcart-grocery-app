import React, { useState, useEffect, useCallback, useMemo, Suspense, lazy } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, ShieldCheck, Zap, Leaf, ArrowUpDown } from 'lucide-react'
import { getProducts } from '../api/api.js'
import ProductCard from '../components/ProductCard.jsx'
import SearchBar from '../components/SearchBar.jsx'
import QuickInspectModal from '../components/QuickInspectModal.jsx'
import './Home.css'

const Hero3D = lazy(() => import('../components/Hero3D.jsx'))

const CATEGORIES = [
  { id: 'All', label: 'All Items', icon: '🧺' },
  { id: 'Fruits', label: 'Fruits', icon: '🍎' },
  { id: 'Vegetables', label: 'Veggies', icon: '🥕' },
  { id: 'Dairy', label: 'Dairy', icon: '🧀' },
  { id: 'Bakery', label: 'Bakery', icon: '🥐' },
  { id: 'Beverages', label: 'Drinks', icon: '🧃' },
  { id: 'Snacks', label: 'Snacks', icon: '🥨' },
  { id: 'Saved', label: 'Saved', icon: '❤️' },
]

export default function Home({
  cartMap = {},
  onAddToCart,
  onUpdateCartQty,
  onCartRefresh,
}) {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [sortBy, setSortBy] = useState('featured') // 'featured' | 'price-asc' | 'price-desc'
  const [inStockOnly, setInStockOnly] = useState(false)
  const [inspectProduct, setInspectProduct] = useState(null)
  const [savedIds, setSavedIds] = useState(() => {
    try {
      const raw = localStorage.getItem('freshcart_wishlist')
      return raw ? JSON.parse(raw) : []
    } catch {
      return []
    }
  })

  const toggleSave = (productId) => {
    setSavedIds((prev) => {
      const next = prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
      try {
        localStorage.setItem('freshcart_wishlist', JSON.stringify(next))
      } catch {
        // ignore storage quota errors
      }
      return next
    })
  }

  const displayedProducts = useMemo(() => {
    let list = category === 'Saved'
      ? products.filter((p) => savedIds.includes(p.id))
      : [...products]
    if (inStockOnly) {
      list = list.filter((p) => p.stock > 0)
    }
    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.price - b.price)
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price)
    }
    return list
  }, [products, category, savedIds, sortBy, inStockOnly])

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getProducts({
        category: category === 'All' || category === 'Saved' ? '' : category,
        search,
      })
      setProducts(data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [category, search])

  useEffect(() => {
    const timer = setTimeout(fetchProducts, 220)
    return () => clearTimeout(timer)
  }, [fetchProducts])

  return (
    <div className="home-container">
      {/* Hero Banner with Spatial Interactive Showcase */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">
            <Sparkles size={14} className="hero-badge-sparkle" />
            <span>ARTISANAL GROCERY MARKET</span>
          </div>

          <h1 className="hero-headline">
            Farm-Fresh Produce, <br />
            <span className="hero-gradient-text">Delivered Fast</span>
          </h1>

          <p className="hero-subtext">
            Hand-picked fruits, daily essentials, and fresh harvests—inspect every detail
            and get doorstep delivery in under 20 minutes.
          </p>

          <div className="hero-perks">
            <div className="perk-pill">
              <Leaf size={14} className="perk-icon" /> 100% Organic
            </div>
            <div className="perk-pill">
              <Zap size={14} className="perk-icon" /> 20-Min Express
            </div>
            <div className="perk-pill">
              <ShieldCheck size={14} className="perk-icon" /> Farm Guaranteed
            </div>
          </div>
        </div>

        {/* Spatial Interactive Canvas Showcase */}
        <div className="hero-3d-wrapper">
          <Suspense fallback={<div className="hero-loading-fallback">Loading fresh showcase…</div>}>
            <Hero3D />
          </Suspense>
        </div>
      </section>

      {/* Storefront Toolbar (Search + Categories) */}
      <section className="storefront-toolbar">
        <div className="toolbar-header">
          <div>
            <h2 className="section-title">Today's Fresh Picks</h2>
            <p className="section-subtitle">
              {loading
                ? 'Updating catalog…'
                : `${displayedProducts.length} fresh ${displayedProducts.length === 1 ? 'item' : 'items'} available right now`}
            </p>
          </div>
          <div className="toolbar-controls">
            <SearchBar value={search} onChange={setSearch} />
            <div className="sort-filter-group">
              <label className="instock-toggle">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                />
                <span>In Stock</span>
              </label>
              <div className="sort-select-wrap">
                <ArrowUpDown size={14} className="sort-icon" />
                <select
                  className="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort products"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Floating Category Filter Pills with animated active layout indicator */}
        <div className="category-scroll-container">
          <div className="category-pills-row">
            {CATEGORIES.map((cat) => {
              const isActive = category === cat.id
              return (
                <button
                  key={cat.id}
                  className={`cat-pill${isActive ? ' active' : ''}`}
                  onClick={() => setCategory(cat.id)}
                >
                  <span className="cat-pill-icon">{cat.icon}</span>
                  <span className="cat-pill-label">{cat.label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="activeCategoryIndicator"
                      className="cat-pill-active-bg"
                      transition={{ type: 'spring', damping: 22, stiffness: 320 }}
                    />
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* Product Catalog Grid */}
      <section className="catalog-section">
        {loading ? (
          <div className="catalog-loading">
            <div className="catalog-spinner" />
            <p>Harvesting fresh items…</p>
          </div>
        ) : error ? (
          <div className="catalog-error">
            <p>⚠️ {error}</p>
            <button onClick={fetchProducts} className="retry-btn">
              Retry
            </button>
          </div>
        ) : displayedProducts.length === 0 ? (
          <div className="catalog-empty">
            <div className="empty-icon">🥬</div>
            <h3>No matching groceries found</h3>
            <p>Try searching for a different item or switch category.</p>
            <button
              className="clear-filter-btn"
              onClick={() => {
                setCategory('All')
                setSearch('')
                setInStockOnly(false)
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <motion.div className="product-bento-grid" layout>
            <AnimatePresence>
              {displayedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  cartQty={cartMap[product.id] || 0}
                  isSaved={savedIds.includes(product.id)}
                  onToggleSave={toggleSave}
                  onAddToCart={onAddToCart}
                  onUpdateCartQty={onUpdateCartQty}
                  onQuickInspect={(p) => setInspectProduct(p)}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </section>

      {/* Quick Inspect Modal */}
      <QuickInspectModal
        product={inspectProduct}
        isOpen={Boolean(inspectProduct)}
        onClose={() => setInspectProduct(null)}
        cartQty={inspectProduct ? (cartMap[inspectProduct.id] ?? cartMap[String(inspectProduct.id)] ?? 0) : 0}
        onAddToCart={onAddToCart}
        onUpdateCartQty={onUpdateCartQty}
      />
    </div>
  )
}
