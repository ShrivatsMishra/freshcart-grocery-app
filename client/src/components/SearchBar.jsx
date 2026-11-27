import React from 'react'
import { Search, X } from 'lucide-react'
import './SearchBar.css'

export default function SearchBar({ value, onChange }) {
  return (
    <div className="search-bar-modern">
      <Search size={18} className="search-icon-svg" />
      <input
        type="text"
        className="search-input-modern"
        placeholder="Search fresh groceries, organic fruits, dairy..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button
          className="search-clear-modern"
          onClick={() => onChange('')}
          title="Clear search"
        >
          <X size={15} />
        </button>
      )}
    </div>
  )
}
