import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import './FlyingCartAnimation.css'

export default function FlyingCartAnimation({ flyingItems = [] }) {
  return (
    <div className="flying-cart-portal">
      <AnimatePresence>
        {flyingItems.map((item) => (
          <motion.div
            key={item.id}
            className="flying-cart-item"
            initial={{
              left: item.startX,
              top: item.startY,
              width: item.startWidth,
              height: item.startHeight,
              scale: 1,
              opacity: 1,
              rotate: 0,
            }}
            animate={{
              left: [item.startX, (item.startX + item.targetX) / 2 - 30, item.targetX],
              top: [item.startY, Math.min(item.startY, item.targetY) - 80, item.targetY],
              width: [item.startWidth, 60, 24],
              height: [item.startHeight, 60, 24],
              scale: [1, 1.2, 0.3],
              rotate: [0, -15, 25],
              opacity: [1, 1, 0.4],
            }}
            transition={{
              duration: 0.72,
              ease: [0.25, 1, 0.5, 1],
            }}
          >
            <img src={item.image} alt={item.name} className="flying-item-img" />
            <div className="flying-item-glow" />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
