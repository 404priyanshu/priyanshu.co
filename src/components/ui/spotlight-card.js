'use client'

import { useEffect, useRef } from 'react'

import { cn } from '@/lib/utils'

export const SpotlightCard = ({ children, className, ...props }) => {
  const cardRef = useRef(null)
  // The card's position is cached while the pointer is over it, so pointer moves don't
  // force a layout read each time. A scroll (of any ancestor, hence capture) or a resize
  // moves the card under a still pointer, so either one drops the cache.
  const rectRef = useRef(null)
  const clearRectRef = useRef(() => {
    rectRef.current = null
  })

  // Adding the same listener twice is a no-op, so this is safe to call on every cache fill.
  const startListening = () => {
    window.addEventListener('scroll', clearRectRef.current, { capture: true, passive: true })
    window.addEventListener('resize', clearRectRef.current, { passive: true })
  }

  const stopListening = () => {
    window.removeEventListener('scroll', clearRectRef.current, true)
    window.removeEventListener('resize', clearRectRef.current)
  }

  useEffect(() => stopListening, [])

  const handlePointerEnter = (e) => {
    if (e.pointerType === 'touch' || !cardRef.current) return
    rectRef.current = cardRef.current.getBoundingClientRect()
    startListening()
  }

  const handlePointerLeave = () => {
    rectRef.current = null
    stopListening()
  }

  const handlePointerMove = (e) => {
    if (e.pointerType === 'touch' || !cardRef.current) return
    // A pointer already resting on the card before hydration gets moves without an enter,
    // so a move that fills the cache also starts the listeners.
    if (!rectRef.current) {
      rectRef.current = cardRef.current.getBoundingClientRect()
      startListening()
    }
    const rect = rectRef.current
    cardRef.current.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`)
    cardRef.current.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`)
  }

  return (
    <div
      ref={cardRef}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerMove={handlePointerMove}
      className={cn('spotlight-card group', className)}
      {...props}
    >
      {/* Glowing border highlight */}
      <div className="spotlight-glow" aria-hidden="true" />
      {/* Glowing background highlight */}
      <div className="spotlight-glow-bg" aria-hidden="true" />
      {/* Inner layout element */}
      <div className="relative z-1">{children}</div>
    </div>
  )
}
