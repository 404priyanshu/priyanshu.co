'use client'

import { useCallback, useEffect, useId, useRef, useState } from 'react'

import { PeelSticker } from '@/components/peel-sticker'
import { cn } from '@/lib/utils'

// A glossy holographic black cat die-cut sticker sitting with its tail curled.
// Square viewBox so the peel fold lines up cleanly with the corner.
const BODY =
  'M47 32 L46 12 L57.5 21.5 Q65 19 72.5 21.5 L84 12 L83 32 Q87.5 44 81.5 52.5 Q90.5 66 88.5 84 Q87.5 92 78.5 92 L40 92 Q32 92 33 84 Q34 65 47.5 52.5 Q42.5 43 47 32 Z'
const TAIL = 'M38 88 C20 91 12.5 78 17 64.5 C19.5 57 24.5 53 22 45.5'

const PET_NOTES = ['purr~', 'meow!', 'nya~', '♥']
const STICK_NOTES = ['stuck! ♥', 'cozy~', 'new spot!']

function CatArt({ size, mood = 'idle', plain = false, idPrefix }) {
  const clipId = `${idPrefix}-clip`
  const holoId = `${idPrefix}-holo`
  const glintId = `${idPrefix}-glint`
  const isHappy = mood === 'happy'
  const isSurprised = mood === 'surprised' || mood === 'lifted'

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      {!plain && (
        <defs>
          <clipPath id={clipId}>
            <path d={BODY} />
          </clipPath>
          <linearGradient id={holoId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f472b6" />
            <stop offset="28%" stopColor="#c084fc" />
            <stop offset="56%" stopColor="#60a5fa" />
            <stop offset="80%" stopColor="#5eead4" />
            <stop offset="100%" stopColor="#fde047" />
          </linearGradient>
          <linearGradient id={glintId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="44%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.62" />
            <stop offset="56%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
      )}

      {/* White vinyl sticker cut-out border */}
      <g stroke="#fff" strokeLinecap="round" strokeLinejoin="round">
        <path className={plain ? undefined : 'cat-tail'} d={TAIL} strokeWidth="16" />
        <path d={BODY} fill="#fff" strokeWidth="8" />
      </g>

      {/* Cat silhouette */}
      <path
        className={plain ? undefined : 'cat-tail'}
        d={TAIL}
        stroke="#141418"
        strokeWidth="8.5"
        strokeLinecap="round"
      />
      <path d={BODY} fill="#141418" />

      {!plain && (
        <>
          {/* Soft pink inner ears */}
          <path d="M50 24 L49.5 16.5 L55.5 22 Z" fill="#f472b6" opacity="0.5" />
          <path d="M80 24 L80.5 16.5 L74.5 22 Z" fill="#f472b6" opacity="0.5" />

          {/* Holographic foil wash + glossy diagonal vinyl glint, clipped to body */}
          <g clipPath={`url(#${clipId})`} style={{ pointerEvents: 'none' }}>
            <rect className="cat-holo" x="-25" y="-25" width="150" height="150" fill={`url(#${holoId})`} />
            <rect className="cat-glint" x="-60" y="-40" width="220" height="180" fill={`url(#${glintId})`} />
          </g>

          {/* Subtle cute rosy cheeks + tiny pink nose */}
          <ellipse className="cat-blush" cx="49.5" cy="44" rx="3.4" ry="2" fill="#f472b6" />
          <ellipse className="cat-blush" cx="80.5" cy="44" rx="3.4" ry="2" fill="#f472b6" />
          <path d="M63.4 42.5 L66.6 42.5 L65 44.6 Z" fill="#f472b6" />

          {/* Eyes: happy squint, wide surprised peel/lift eyes, or live cursor-tracking blinking eyes */}
          {isHappy ? (
            <g stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none">
              <path d="M52.5 38.5 Q57 32.5 61.5 38.5" />
              <path d="M68.5 38.5 Q73 32.5 77.5 38.5" />
            </g>
          ) : (
            <g className={isSurprised ? undefined : 'cat-eyes'}>
              <ellipse cx="57" cy="37" rx={isSurprised ? 5.8 : 5.2} ry={isSurprised ? 6.5 : 5.8} fill="#fff" />
              <ellipse cx="73" cy="37" rx={isSurprised ? 5.8 : 5.2} ry={isSurprised ? 6.5 : 5.8} fill="#fff" />
              <g className="cat-pupils">
                <circle cx="57.5" cy="37" r={isSurprised ? 3.2 : 2.6} fill="#111" />
                <circle cx="73.5" cy="37" r={isSurprised ? 3.2 : 2.6} fill="#111" />
                <circle cx="58.6" cy="35.6" r="1.05" fill="#fff" />
                <circle cx="74.6" cy="35.6" r="1.05" fill="#fff" />
                <circle cx="56.3" cy="38.2" r="0.55" fill="#fff" opacity="0.85" />
                <circle cx="72.3" cy="38.2" r="0.55" fill="#fff" opacity="0.85" />
              </g>
            </g>
          )}
        </>
      )}
    </svg>
  )
}

export function CatSticker({ size = 56, className }) {
  const idPrefix = useId().replace(/:/g, '')
  const wrapperRef = useRef(null)
  const petCountRef = useRef(0)
  const stickCountRef = useRef(0)
  const moodTimerRef = useRef(0)
  const burstIdRef = useRef(0)
  const burstTimersRef = useRef(new Set())
  const [mood, setMood] = useState('idle')
  const [bursts, setBursts] = useState([])

  // Gently track the visitor's cursor with the cat's pupils via CSS variables (zero re-renders).
  useEffect(() => {
    const el = wrapperRef.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!window.matchMedia('(pointer: fine)').matches) return

    let frame = 0
    let targetX = 0
    let targetY = 0
    let cachedRect = null

    const clearRect = () => {
      cachedRect = null
    }

    const updateEyes = () => {
      frame = 0
      const target = el.querySelector('.peel-sticker') ?? el
      const rect = cachedRect ?? target.getBoundingClientRect()
      cachedRect = rect
      const cx = rect.left + rect.width * 0.65
      const cy = rect.top + rect.height * 0.37
      const dx = targetX - cx
      const dy = targetY - cy
      const dist = Math.hypot(dx, dy) || 1
      const strength = Math.min(1, dist / 140)
      const ex = (dx / dist) * 2.1 * strength
      const ey = (dy / dist) * 1.5 * strength
      el.style.setProperty('--eye-x', `${ex.toFixed(2)}px`)
      el.style.setProperty('--eye-y', `${ey.toFixed(2)}px`)
    }

    const onPointerMove = (event) => {
      if (event.pointerType === 'touch') return
      targetX = event.clientX
      targetY = event.clientY
      if (!frame) frame = window.requestAnimationFrame(updateEyes)
    }

    // Also clear eye rect cache after any pointerup (in case the sticker was moved).
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerup', clearRect, { passive: true })
    window.addEventListener('scroll', clearRect, { capture: true, passive: true })
    window.addEventListener('resize', clearRect, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', clearRect)
      window.removeEventListener('scroll', clearRect, true)
      window.removeEventListener('resize', clearRect)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => {
    const timers = burstTimersRef.current
    return () => {
      window.clearTimeout(moodTimerRef.current)
      timers.forEach((timer) => window.clearTimeout(timer))
      timers.clear()
    }
  }, [])

  const spawnBurst = useCallback((note) => {
    const id = ++burstIdRef.current
    setBursts((prev) => [...prev.slice(-3), { id, note }])

    const timer = window.setTimeout(() => {
      setBursts((prev) => prev.filter((item) => item.id !== id))
      burstTimersRef.current.delete(timer)
    }, 1150)
    burstTimersRef.current.add(timer)
  }, [])

  const handleTap = useCallback(() => {
    setMood('happy')
    window.clearTimeout(moodTimerRef.current)
    moodTimerRef.current = window.setTimeout(() => setMood('idle'), 1050)

    const note = PET_NOTES[petCountRef.current % PET_NOTES.length]
    petCountRef.current += 1
    spawnBurst(note)
  }, [spawnBurst])

  const handlePeelChange = useCallback((peel) => {
    if (peel < 0.72) {
      window.clearTimeout(moodTimerRef.current)
      setMood('surprised')
    } else {
      setMood((prev) => (prev === 'surprised' ? 'idle' : prev))
    }
  }, [])

  const handleLiftChange = useCallback((lifted) => {
    window.clearTimeout(moodTimerRef.current)
    if (lifted) setMood('lifted')
  }, [])

  const handleStick = useCallback(
    ({ returnedHome }) => {
      setMood('happy')
      window.clearTimeout(moodTimerRef.current)
      moodTimerRef.current = window.setTimeout(() => setMood('idle'), 1000)

      const note = returnedHome ? 'home! ♥' : STICK_NOTES[stickCountRef.current % STICK_NOTES.length]
      if (!returnedHome) stickCountRef.current += 1
      spawnBurst(note)
    },
    [spawnBurst]
  )

  return (
    <span ref={wrapperRef} data-mood={mood} className={cn('cat-sticker-wrap', className)}>
      <PeelSticker
        size={size}
        detachable
        onTap={handleTap}
        onPeelChange={handlePeelChange}
        onLiftChange={handleLiftChange}
        onStick={handleStick}
        back={<CatArt size={size} plain idPrefix={`${idPrefix}-b`} />}
        overlay={bursts.map((burst) => (
          <span key={burst.id} className="cat-burst" aria-hidden="true">
            <span className="cat-burst-sparkle cat-burst-s1">✦</span>
            <span className="cat-burst-pill">{burst.note}</span>
            <span className="cat-burst-sparkle cat-burst-s2">✧</span>
          </span>
        ))}
      >
        <CatArt size={size} mood={mood} idPrefix={`${idPrefix}-f`} />
      </PeelSticker>
    </span>
  )
}
