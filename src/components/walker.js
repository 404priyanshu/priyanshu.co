'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'

import styles from './walker.module.css'

const ink = '#181818'
const accent = '#797979'

// Draw on a 24 × 32 grid. Keep the edges crisp at the displayed size.
function Sprite({ facing }) {
  return (
    <svg width="33" height="44" viewBox="0 0 24 32" shapeRendering="crispEdges" fill={ink}>
      <path opacity=".14" d="M4 31h17v1H4z" />
      <g className={styles.pet}>
        {[0, 1].map((i) => (
          <g key={i} className={styles.foot} style={{ '--delay': i ? '-400ms' : '0ms' }}>
            <path d="M9 25h5v3h2v1h1v2H9z" />
            <path fill="white" d="M10 29h6v1h-6z" />
          </g>
        ))}
        <g className={styles.body}>
          <path d="M7 17h11v2h1v2h1v4h-4v2H7v-2H5v-5h2z" />
          <path fill="#ffffff" d="M8 18h9v3h1v3h-2v1H8z" />
          <path fill="#bbbbbb" d="M8 19h2v4h2v1h4v1H8z" />
          <path fill={accent} d="M13 21h1v1h1v-1h1v2h-1v1h-1v-1h-1z" />
          <g className={styles.hand}>
            <path d="M6 19h4v5H9v2H5v-1H4v-4h2z" />
            <path fill="white" d="M6 21h3v2H6z" />
            <path fill="#dadada" d="M5 23h3v2H5z" />
          </g>
          {facing ? (
            <g>
              <path d="M10 2h4v17h-4zM7 3h3v16h-3zM14 3h3v16h-3zM4 4h3v12h-3zM17 4h3v12h-3zM2 6h2v9h-2zM20 6h2v9h-2zM3 15h1v1h-1zM20 15h1v1h-1zM5 16h2v1h-2zM17 16h2v1h-2zM6 17h1v1h-1zM17 17h1v1h-1z" />
              <path fill="#505050" d="M13 5h2v1h-2zM14 6h2v1h-2z" />
              <path
                fill="#f5f5f5"
                d="M14 7h1v2h-1zM7 8h7v1h-7zM15 8h2v1h-2zM11 9h2v2h-2zM11 12h2v4h-2zM6 14h1v2h-1zM9 14h2v1h-2zM13 14h2v1h-2zM17 14h1v2h-1zM7 15h3v2h-3zM14 15h3v2h-3zM10 16h1v1h-1zM13 16h1v1h-1z"
              />
              <path fill="#dadada" d="M6 16h1v1h-1zM17 16h1v1h-1zM7 17h10v1h-10z" />
              <path fill="#f9b4cf" d="M7 14h2v1h-2zM15 14h2v1h-2z" />
              <path fill="#fff" d="M6 10h4v1h-4zM14 10h4v1h-4zM6 11h1v2h-1zM9 11h1v2h-1zM14 11h1v2h-1zM17 11h1v2h-1z" />
              {/* Same pink headphones as the side view, worn over the hair. */}
              <path
                fill="#f472a6"
                d="M7 4h10v1h-10zM5 5h3v1h-3zM16 5h3v1h-3zM4 6h2v1h-2zM18 6h2v1h-2zM4 7h1v8h-1zM19 7h1v8h-1zM3 9h1v6h-1zM20 9h1v6h-1z"
              />
              <path fill="#ffd6e6" d="M3 10h1v2h-1zM19 10h1v2h-1z" />
            </g>
          ) : (
            <g className={styles.head}>
              <path d="M6 4h3V3h2V2h3v1h4v2h2v2h2v3h-1v5h-1v2h-2v1h-2v1H9v-1H6v-2H4v-2H3V9H2V8h2V6h2z" />
              <path fill="#dadada" d="M8 10h3V8h1v2h3V8h1v1h2v1h2v5h-1v1h-2v1H9v-2H7z" />
              <path fill="#f5f5f5" d="M10 10h9v5h-2v1h-6z" />
              <path fill="#505050" d="M7 5h3v1H7zM6 6h2v1H6zM14 4h3v1h-3zM16 5h2v1h-2z" />
              <path d="M8 10h13v4h-1v1h-4v-1h-1v-2h-1v2h-1v1H9v-1H8z" />
              <path fill="#fff" d="M9 11h4v3H9zM16 11h4v3h-4z" />
              <path className={styles.eyes} d="M11 12h1v2h-1zM18 12h1v2h-1z" />
              <path d="M14 15h2v1h-2z" />
              <path fill={accent} d="M8 15h2v1H8zM18 15h1v1h-1z" />
              {/* Headphones with a little white reflection. */}
              <path d="M2 10h5v1h1v5H7v1H3v-1H2z" />
              <path fill="#f472a6" d="M3 11h3v1h1v3H6v1H3zM4 10V7h1V6h1V5h2V4h3v1H9v1H7v1H6v3z" />
              <path fill="#ffd6e6" d="M3 12h1v2H3z" />
            </g>
          )}
        </g>
        <path className={styles.heart} fill="#ed2444" d="M16 -2h2v1h1v-1h2v3h-1v1h-1v1h-1V2h-1V1h-1z" />
        <path className={styles.dots} d="M12 0h1v1h-1zM15 0h1v1h-1zM18 0h1v1h-1z" />
      </g>
      <g className={styles.ball}>
        <g className={styles.spin}>
          <path d="M22 22h5v1h2v2h1v4h-1v1h-2v1h-5v-1h-2v-2h-1v-3h1v-2h2z" />
          <path fill="white" d="M22 23h5v1h1v1h1v3h-1v1h-2v1h-4v-1h-1v-2h-1v-2h2z" />
          <path d="M23 25h3v3h-3zM21 23h2v2h-2zM27 24h2v2h-2zM21 28h2v2h-2zM26 28h2v2h-2z" />
        </g>
      </g>
    </svg>
  )
}

const messages = [
  'Hey! I live down here.',
  'Ask me about CallAaya.',
  'One more step…',
  'My playlist? Lo-fi bugs.',
  'Try asking about RAG.',
  'Tiny legs. Big plans.',
  'BRB, counting pixels.'
]

export function Walker() {
  const [dialog, setDialog] = useState(null)
  const next = useRef(0)

  const bubble = useRef(null)
  useLayoutEffect(() => {
    if (!dialog) return
    const rect = bubble.current.getBoundingClientRect()
    const shift = Math.max(12 - rect.left, Math.min(0, innerWidth - 12 - rect.right))
    bubble.current.style.setProperty('--shift', shift + 'px')
  }, [dialog])

  function talk() {
    delete ref.current.dataset.action
    const index = next.current
    next.current = (index + 1) % messages.length
    setDialog({ index })
  }

  useEffect(() => {
    if (!dialog) return
    const close = () => setDialog(null)
    const escape = (event) => {
      if (event.key === 'Escape') close()
    }
    const outside = (event) => {
      if (!ref.current?.contains(event.target)) close()
    }
    const timer = setTimeout(close, 1600)
    document.addEventListener('keydown', escape)
    document.addEventListener('pointerdown', outside)
    window.addEventListener('resize', close)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('keydown', escape)
      document.removeEventListener('pointerdown', outside)
      window.removeEventListener('resize', close)
    }
  }, [dialog])

  const ref = useRef(null)
  useEffect(() => {
    const pet = ref.current
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let timer
    function size() {
      const available = innerWidth - (innerWidth >= 1024 ? 242 : 120)
      // Each cycle covers 16 of the 24 viewBox units.
      const stride = (pet.querySelector('svg').clientWidth * 16) / 24
      const cycles = Math.max(1, Math.floor(available / stride))
      pet.style.setProperty('--distance', cycles * stride + 'px')
      pet.style.setProperty('--trip', cycles * 1600 + 'ms')
    }
    function react(event) {
      if (pet.contains(event.target) || reduced.matches || !(event.target instanceof Element)) return
      const typing = event.target.closest('#ask-input')
      const target = event.target.closest('[data-ask-option]')
      if (!typing && !target) return
      const action = typing ? 'listen' : 'hop'
      pet.dataset.action = action
      clearTimeout(timer)
      timer = setTimeout(() => delete pet.dataset.action, typing ? 1250 : 640)
    }
    let playTimer
    function scheduleFootball(delay) {
      playTimer = setTimeout(() => {
        if (!document.hidden && !reduced.matches && !pet.dataset.action && !pet.hasAttribute('data-speaking')) {
          pet.dataset.action = 'football'
          timer = setTimeout(() => delete pet.dataset.action, 2400)
        }
        scheduleFootball(22000 + Math.random() * 26000)
      }, delay)
    }
    scheduleFootball(6000 + Math.random() * 4000)
    size()
    window.addEventListener('resize', size)
    document.addEventListener('click', react, true)
    document.addEventListener('input', react)
    return () => {
      clearTimeout(timer)
      clearTimeout(playTimer)
      window.removeEventListener('resize', size)
      document.removeEventListener('click', react, true)
      document.removeEventListener('input', react)
    }
  }, [])
  return (
    <div ref={ref} className={styles.walker} data-speaking={dialog ? '' : undefined}>
      <button
        type="button"
        className={styles.petButton}
        onClick={talk}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse') setDialog(null)
        }}
        aria-label="Talk to the pixel pet"
        onBlur={() => setDialog(null)}
      >
        <Sprite facing={!!dialog} />
      </button>
      <span role="status" aria-live="polite" aria-atomic="true">
        {dialog && (
          <span key={dialog.index} className={styles.bubble} ref={bubble}>
            <span>{messages[dialog.index]}</span>
          </span>
        )}
      </span>
    </div>
  )
}
