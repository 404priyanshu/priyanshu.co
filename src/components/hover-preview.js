'use client'

import { AnimatePresence, motion, useReducedMotion, useSpring } from 'framer-motion'
import { Fingerprint, GitPullRequest } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const spring = { stiffness: 410, damping: 38 }

function Artwork({ name }) {
  if (name === 'Vernier' || name === 'Crumbprint') {
    const review = name === 'Vernier'
    const Icon = review ? GitPullRequest : Fingerprint
    return (
      <div
        className={`flex aspect-[40/21] flex-col items-center justify-center gap-3 text-white ${review ? 'bg-[#153e35]' : 'bg-[#501e15]'}`}
      >
        <Icon size={36} strokeWidth={1.4} />
        <span className="text-3xl font-semibold tracking-tight">{name}</span>
        <span className="font-mono text-[10px] tracking-widest uppercase">
          {review ? 'Pull request review' : 'Local privacy audit'}
        </span>
      </div>
    )
  }
  return (
    <img
      alt=""
      src={name.startsWith('/') ? name : `/assets/previews/${name}.webp`}
      className="block max-h-[65vh] w-full object-cover"
      style={{ aspectRatio: name.startsWith('/') ? '1' : '40/21' }}
    />
  )
}

export function HoverPreview({ preview, children, ...props }) {
  const [visible, setVisible] = useState(false)
  const [width, setWidth] = useState(0)
  const reduced = useReducedMotion()
  const x = useSpring(0, spring)
  const y = useSpring(0, spring)
  const anchor = useRef(null)

  function hide() {
    anchor.current = null
    setVisible(false)
  }

  useEffect(() => {
    if (!visible) return
    const escape = (event) => {
      if (event.key === 'Escape') hide()
    }
    window.addEventListener('keydown', escape)
    window.addEventListener('scroll', hide, true)
    window.addEventListener('resize', hide)
    window.addEventListener('blur', hide)
    return () => {
      window.removeEventListener('keydown', escape)
      window.removeEventListener('scroll', hide, true)
      window.removeEventListener('resize', hide)
      window.removeEventListener('blur', hide)
    }
  }, [visible])

  function show(event) {
    if (props['aria-expanded']) return
    if (event.pointerType === 'touch' || !window.matchMedia('(hover: hover) and (min-width: 640px)').matches) return
    if (event.type === 'focus' && !event.currentTarget.matches(':focus-visible')) return
    const rect = event.currentTarget.getBoundingClientRect()
    // Fit the wider side of the trigger, leaving room for pointer drift.
    const right = innerWidth - rect.right
    const left = rect.left
    const available = Math.max(right, left) - 42
    if (available < 180) return
    const size = Math.min(360, available, innerHeight * (preview.startsWith('/') ? 0.65 : 1))
    const px = right >= left ? rect.right + 22 : left - size - 22
    const top = rect.top + rect.height / 2
    const half = (size * (preview.startsWith('/') ? 1 : 0.525)) / 2
    const py = Math.max(half + 18, Math.min(innerHeight - half - 18, top))
    setWidth(size)
    anchor.current = { px, py, center: rect.left + rect.width / 2, top }
    x.jump(px)
    y.jump(py)
    setVisible(true)
  }

  function follow(event) {
    const a = anchor.current
    if (!a || reduced) return
    x.set(a.px + Math.max(-10, Math.min(10, (event.clientX - a.center) * 0.2)))
    y.set(a.py + (event.clientY - a.top) * 0.4)
  }

  const Trigger = props.href ? 'a' : 'button'
  return (
    <>
      <Trigger
        {...props}
        onPointerEnter={show}
        onPointerMove={follow}
        onPointerLeave={hide}
        onFocus={show}
        onBlur={hide}
        onClick={(event) => {
          hide()
          props.onClick?.(event)
        }}
      >
        {children}
      </Trigger>
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {visible && (
              <motion.div
                aria-hidden="true"
                data-preview=""
                className="pointer-events-none fixed top-0 left-0 z-[100]"
                style={{ x, y, width }}
                initial={{ opacity: 0, scale: reduced ? 1 : 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: reduced ? 1 : 0.98 }}
                transition={{ duration: reduced ? 0 : 0.16, ease: 'easeOut' }}
              >
                <div
                  className="overflow-hidden rounded-xl bg-white shadow-[0_14px_40px_rgb(0_0_0/0.16)] ring-1 ring-black/10"
                  style={{ transform: 'translateY(-50%)' }}
                >
                  <Artwork name={preview} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  )
}

export function JourneyPhoto({ title, src, alt, children }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <div className="space-y-3">
      <h3 className="mb-0 text-[14px] font-semibold tracking-tight text-zinc-950">
        <span className="sm:[@media(hover:hover)]:hidden">{title}</span>
        <HoverPreview
          type="button"
          preview={src}
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          className="decoration-zinc-350 hidden cursor-pointer text-left underline underline-offset-4 hover:decoration-zinc-900 sm:[@media(hover:hover)]:inline-block"
        >
          {title}
        </HoverPreview>
      </h3>
      {children}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={`border-zinc-150 h-auto max-w-full rounded-xl border shadow-xs md:max-w-lg ${expanded ? '' : 'sm:[@media(hover:hover)]:hidden'}`}
      />
    </div>
  )
}
