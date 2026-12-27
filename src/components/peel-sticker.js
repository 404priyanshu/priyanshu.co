'use client'

import { useEffect, useRef } from 'react'

import { cn } from '@/lib/utils'

const MIN_PEEL = 0.22
const TAP_DISTANCE = 4
const DETACH_DISTANCE = 12
const HOME_SNAP_RADIUS = 8

// A glossy vinyl sticker whose top-right corner peels back. Hover lifts the corner and
// tilts the specular/holo sheen toward the pointer. Press-and-drag peels the corner back;
// pulling past DETACH_DISTANCE peels the sticker completely off so you can carry and stick
// it anywhere on the page (it stays anchored to page scroll). Letting go before detaching
// snaps it flat with a spring. Tapping triggers `onTap`.
export function PeelSticker({
  size = 56,
  className,
  detachable = false,
  back,
  overlay,
  onTap,
  onPeelChange,
  onLiftChange,
  onStick,
  children
}) {
  const ref = useRef(null)
  const drag = useRef(null)
  const posRef = useRef({ x: 0, y: 0, rotate: 0 })
  const rectRef = useRef(null)
  const peekTimer = useRef(0)
  const stickTimer = useRef(0)
  const clearRectRef = useRef(() => {
    rectRef.current = null
  })

  const stopRectListeners = () => {
    window.removeEventListener('scroll', clearRectRef.current, true)
    window.removeEventListener('resize', clearRectRef.current)
  }

  // Peel the corner a little, once, shortly after the page settles, so people can see
  // the sticker moves. Skipped for reduced motion.
  useEffect(() => {
    const element = ref.current
    if (!element) return
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      peekTimer.current = window.setTimeout(() => peek(element), 1400)
    }
    return () => {
      window.clearTimeout(peekTimer.current)
      window.clearTimeout(stickTimer.current)
      stopRectListeners()
    }
  }, [])

  function peek(element) {
    element.dataset.peeked = ''
    window.clearTimeout(peekTimer.current)
    peekTimer.current = window.setTimeout(() => delete element.dataset.peeked, 650)
  }

  function applyPosition(element, { x, y, rotate }) {
    element.style.setProperty('--stick-x', `${x.toFixed(1)}px`)
    element.style.setProperty('--stick-y', `${y.toFixed(1)}px`)
    element.style.setProperty('--stick-rotate', `${rotate.toFixed(1)}deg`)
  }

  function resetSurface(element) {
    element.style.setProperty('--tilt-x', '0deg')
    element.style.setProperty('--tilt-y', '0deg')
    element.style.setProperty('--shine-x', '30%')
    element.style.setProperty('--shine-y', '25%')
  }

  function onPointerEnter(event) {
    if (event.pointerType === 'touch' || !ref.current) return
    rectRef.current = ref.current.getBoundingClientRect()
    window.addEventListener('scroll', clearRectRef.current, { capture: true, passive: true })
    window.addEventListener('resize', clearRectRef.current, { passive: true })
  }

  function onPointerLeave(event) {
    rectRef.current = null
    stopRectListeners()
    if (!drag.current) {
      delete event.currentTarget.dataset.landed
      resetSurface(event.currentTarget)
    }
  }

  function onPointerDown(event) {
    if (event.button !== 0 || !event.isPrimary || drag.current) return
    window.clearTimeout(peekTimer.current)
    delete event.currentTarget.dataset.peeked
    delete event.currentTarget.dataset.sticking
    delete event.currentTarget.dataset.landed
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    const scrollEl = event.currentTarget.closest('.scrollable-area')
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      baseX: posRef.current.x,
      baseY: posRef.current.y,
      startScrollTop: scrollEl?.scrollTop ?? 0,
      scrollEl,
      moved: false,
      lifted: false,
      vx: 0
    }
  }

  function onPointerMove(event) {
    const element = event.currentTarget
    const state = drag.current

    if (state) {
      if (event.pointerId !== state.pointerId) return
      const dx = event.clientX - state.startX
      const dy = event.clientY - state.startY
      const dist = Math.hypot(dx, dy)

      if (!state.moved && dist < TAP_DISTANCE) return
      state.moved = true

      // Phase 2: once peeled past the threshold, lift off and follow the pointer anywhere.
      if (detachable && (state.lifted || dist >= DETACH_DISTANCE)) {
        if (!state.lifted) {
          state.lifted = true
          delete element.dataset.dragging
          element.dataset.lifted = ''
          // Snap the peeled corner flat as the whole sticker pops off the page.
          element.style.setProperty('--peel', '1')
          element.style.setProperty('--tilt-x', '0deg')
          element.style.setProperty('--tilt-y', '0deg')
          onLiftChange?.(true)
        }

        const scrollDelta = (state.scrollEl?.scrollTop ?? 0) - state.startScrollTop
        const nextX = state.baseX + dx
        const nextY = state.baseY + dy + scrollDelta
        const vx = event.clientX - state.lastX
        state.lastX = event.clientX
        state.vx = state.vx * 0.65 + vx * 0.35

        const tilt = Math.max(-16, Math.min(16, state.vx * 1.35))
        posRef.current = { x: nextX, y: nextY, rotate: tilt }
        applyPosition(element, posRef.current)
        // Shift holographic sheen dynamically as you carry the sticker across the page.
        element.style.setProperty('--shine-x', `${Math.round(50 + tilt * 2.5)}%`)
        element.style.setProperty('--shine-y', `${Math.round(35 + Math.abs(tilt))}%`)
        return
      }

      // Phase 1: peel the corner back before detaching.
      const diagonalPull = (-dx + dy) / 2
      const pulled = Math.max(diagonalPull, dist * 0.7)
      element.dataset.dragging = ''
      const peel = Math.min(1, Math.max(MIN_PEEL, 1 - (pulled / DETACH_DISTANCE) * (1 - MIN_PEEL)))
      element.style.setProperty('--peel', String(peel))
      element.style.setProperty('--shine-x', `${Math.round((1 - peel) * 110)}%`)
      element.style.setProperty('--shine-y', `${Math.round(peel * 70)}%`)
      element.style.setProperty('--tilt-x', '0deg')
      element.style.setProperty('--tilt-y', '0deg')
      onPeelChange?.(peel)
      return
    }

    if (event.pointerType === 'touch') return
    const rect = rectRef.current ?? element.getBoundingClientRect()
    rectRef.current = rect
    if (rect.width === 0 || rect.height === 0) return

    const nx = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
    const ny = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))
    element.style.setProperty('--shine-x', `${Math.round(nx * 100)}%`)
    element.style.setProperty('--shine-y', `${Math.round(ny * 100)}%`)
    element.style.setProperty('--tilt-x', `${((0.5 - ny) * 14).toFixed(2)}deg`)
    element.style.setProperty('--tilt-y', `${((nx - 0.5) * 14).toFixed(2)}deg`)
  }

  function onPointerUp(event) {
    const element = event.currentTarget
    const state = drag.current
    if (!state || state.pointerId !== event.pointerId) return
    if (event.type === 'pointerup') onPointerMove(event)
    const wasTap = !state.moved && event.type === 'pointerup'
    const wasDragging = state?.moved && !state?.lifted
    const wasLifted = state?.lifted
    drag.current = null

    delete element.dataset.dragging
    delete element.dataset.lifted
    element.style.removeProperty('--peel')
    rectRef.current = null

    if (wasLifted) {
      let { x, y } = posRef.current
      let returnedHome = false
      let restingRotate = Math.max(-6, Math.min(6, state.vx * 0.6))

      // Snap cleanly back to the original perch if dropped right near home.
      if (Math.hypot(x, y) < HOME_SNAP_RADIUS) {
        x = 0
        y = 0
        restingRotate = 0
        returnedHome = true
      } else {
        // Clamp inside the visible scroll container so the cat can never get lost off-screen.
        const container = state.scrollEl
        if (container) {
          const cRect = container.getBoundingClientRect()
          const sRect = element.getBoundingClientRect()
          const pad = 8
          if (sRect.left < cRect.left + pad) x += cRect.left + pad - sRect.left
          if (sRect.right > cRect.right - pad) x -= sRect.right - (cRect.right - pad)
          if (sRect.top < cRect.top + pad) y += cRect.top + pad - sRect.top
          if (sRect.bottom > cRect.bottom - pad) y -= sRect.bottom - (cRect.bottom - pad)
        }
      }

      posRef.current = { x, y, rotate: restingRotate }
      applyPosition(element, posRef.current)
      if (returnedHome) {
        delete element.dataset.placed
      } else {
        element.dataset.placed = ''
      }

      element.dataset.landed = ''
      resetSurface(element)
      element.dataset.sticking = ''
      window.clearTimeout(stickTimer.current)
      stickTimer.current = window.setTimeout(() => delete element.dataset.sticking, 380)

      onLiftChange?.(false)
      onStick?.({ returnedHome })
      return
    }

    if (wasDragging) onPeelChange?.(1)
    if (wasTap) {
      if (event.pointerType !== 'mouse') peek(element)
      onTap?.()
    }
  }

  return (
    <span
      ref={ref}
      aria-hidden="true"
      style={{ '--size': size }}
      className={cn('peel-sticker', className)}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onLostPointerCapture={onPointerUp}
    >
      <span className="peel-sticker-shadow">
        <span className="peel-sticker-front">{children}</span>
      </span>
      <span className="peel-sticker-back">
        <span className="peel-sticker-flap">{back ?? children}</span>
      </span>
      {overlay}
    </span>
  )
}
