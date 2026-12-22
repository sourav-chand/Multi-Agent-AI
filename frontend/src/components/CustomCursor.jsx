import React, { useEffect, useRef, useState } from 'react'

const TRAIL_COUNT = 5

/**
 * Always-on (mouse-capable devices) animated cursor system:
 *  - luminous core dot
 *  - smooth spring-following ring that expands on interactive elements
 *  - fading motion trail
 *  - click ripple burst
 * Activation is based on real pointer/mouse events + any-pointer:fine,
 * so it works on hybrid touchscreen laptops too.
 */
export default function CustomCursor() {
  const [active, setActive] = useState(false)
  const rootRef = useRef(null)
  const dotRef = useRef(null)
  const ringRef = useRef(null)
  const trailRefs = useRef([])
  const rippleRef = useRef(null)

  useEffect(() => {
    const anyFine = window.matchMedia('(any-pointer: fine)')
    const anyHover = window.matchMedia('(any-hover: hover)')
    const check = () => {
      if (anyFine.matches || anyHover.matches) setActive(true)
    }
    check()
    anyFine.addEventListener?.('change', check)
    anyHover.addEventListener?.('change', check)

    // fallback: any genuine (non-touch) mouse movement activates it
    const activateOnMouse = (e) => {
      if (e && e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents) return
      setActive(true)
      window.removeEventListener('mousemove', activateOnMouse)
    }
    window.addEventListener('mousemove', activateOnMouse, { passive: true })

    return () => {
      anyFine.removeEventListener?.('change', check)
      anyHover.removeEventListener?.('change', check)
      window.removeEventListener('mousemove', activateOnMouse)
    }
  }, [])

  useEffect(() => {
    if (!active) return
    const root = rootRef.current
    const dot = dotRef.current
    const ring = ringRef.current
    const ripple = rippleRef.current
    const trails = trailRefs.current.filter(Boolean)
    if (!root || !dot || !ring) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ease = reduce ? 1 : 0.18
    let mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    let ringP = { ...mouse }
    let trailP = Array.from({ length: TRAIL_COUNT }, () => ({ ...mouse }))
    let visible = false
    let down = false
    let hovering = false
    let raf = 0
    let rippleStart = 0

    root.style.opacity = '0'

    const reveal = () => {
      if (visible) return
      visible = true
      root.style.opacity = '1'
      document.documentElement.classList.add('has-custom-cursor')
    }
    const hide = () => {
      visible = false
      root.style.opacity = '0'
      document.documentElement.classList.remove('has-custom-cursor')
    }

    const setHover = (v) => {
      if (hovering === v) return
      hovering = v
      ring.style.width = v ? '58px' : '38px'
      ring.style.height = v ? '58px' : '38px'
      ring.style.borderColor = v ? 'rgba(196, 181, 253, 0.95)' : 'rgba(167, 139, 250, 0.65)'
      ring.style.background = v
        ? 'radial-gradient(circle, rgba(139, 92, 246, 0.22) 0%, rgba(139, 92, 246, 0.04) 70%)'
        : 'radial-gradient(circle, rgba(139, 92, 246, 0.08) 0%, rgba(139, 92, 246, 0.01) 70%)'
      ring.style.boxShadow = v
        ? '0 0 28px rgba(139, 92, 246, 0.55), 0 0 70px rgba(139, 92, 246, 0.25), inset 0 0 18px rgba(167, 139, 250, 0.18)'
        : '0 0 18px rgba(139, 92, 246, 0.32), inset 0 0 10px rgba(167, 139, 250, 0.10)'
      dot.style.transform = `translate3d(${mouse.x}px, ${mouse.y}px, 0) translate(-50%, -50%) scale(${v ? 1.35 : 1})`
    }

    const onMove = (e) => {
      mouse = { x: e.clientX, y: e.clientY }
      reveal()
      dot.style.transform = `translate3d(${mouse.x}px, ${mouse.y}px, 0) translate(-50%, -50%) scale(${down ? 0.7 : hovering ? 1.35 : 1})`
    }

    const isInteractive = (el) =>
      !!el && typeof el.closest === 'function' &&
      !!el.closest('a, button, [role="button"], input, textarea, select, label, summary, [data-cursor="pointer"], .cursor-pointer, iframe')

    const onOver = (e) => setHover(isInteractive(e.target))
    const onDown = (e) => {
      down = true
      rippleStart = performance.now()
      if (ripple) {
        ripple.style.left = `${e.clientX}px`
        ripple.style.top = `${e.clientY}px`
        ripple.style.opacity = '1'
        ripple.style.transform = 'translate(-50%, -50%) scale(0.2)'
        ripple.style.animation = 'none'
        // force reflow to restart animation
        void ripple.offsetWidth
        ripple.style.animation = 'cursor-ripple 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards'
      }
    }
    const onUp = () => { down = false }
    const onLeave = hide
    const onVisibility = () => { if (document.hidden) hide() }

    const loop = () => {
      ringP.x += (mouse.x - ringP.x) * ease
      ringP.y += (mouse.y - ringP.y) * ease
      ring.style.transform = `translate3d(${ringP.x}px, ${ringP.y}px, 0) translate(-50%, -50%) scale(${down ? 0.78 : 1})`

      let leader = mouse
      trails.forEach((t, i) => {
        const f = reduce ? 1 : 0.34 - i * 0.035
        trailP[i].x += (leader.x - trailP[i].x) * f
        trailP[i].y += (leader.y - trailP[i].y) * f
        const size = Math.max(2, 7 - i * 1.1)
        t.style.width = `${size}px`
        t.style.height = `${size}px`
        t.style.transform = `translate3d(${trailP[i].x}px, ${trailP[i].y}px, 0) translate(-50%, -50%)`
        t.style.opacity = visible ? String(Math.max(0.08, 0.42 - i * 0.075)) : '0'
        leader = trailP[i]
      })

      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('mouseover', onOver, { passive: true })
    window.addEventListener('mousedown', onDown)
    window.addEventListener('mouseup', onUp)
    document.addEventListener('mouseleave', onLeave)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseover', onOver)
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('mouseup', onUp)
      document.removeEventListener('mouseleave', onLeave)
      document.removeEventListener('visibilitychange', onVisibility)
      document.documentElement.classList.remove('has-custom-cursor')
    }
  }, [active])

  if (!active) return null

  return (
    <div ref={rootRef} aria-hidden="true" style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 2147483000, opacity: 0, transition: 'opacity 0.2s ease' }}>
      {Array.from({ length: TRAIL_COUNT }).map((_, i) => (
        <div
          key={i}
          ref={el => { trailRefs.current[i] = el }}
          style={{
            position: 'fixed', top: 0, left: 0, borderRadius: '999px',
            background: `linear-gradient(135deg, rgba(196,181,253,${0.9 - i * 0.12}), rgba(129,140,248,${0.8 - i * 0.12}))`,
            boxShadow: '0 0 12px rgba(167, 139, 250, 0.7)',
            filter: 'blur(0.4px)',
            willChange: 'transform', opacity: 0,
            transform: 'translate3d(-100px, -100px, 0) translate(-50%, -50%)',
          }}
        />
      ))}
      <div
        ref={ringRef}
        style={{
          position: 'fixed', top: 0, left: 0, width: 38, height: 38, borderRadius: '999px',
          border: '1.5px solid rgba(167, 139, 250, 0.65)',
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.08) 0%, rgba(139, 92, 246, 0.01) 70%)',
          boxShadow: '0 0 18px rgba(139, 92, 246, 0.32), inset 0 0 10px rgba(167, 139, 250, 0.10)',
          willChange: 'transform, width, height',
          transition: 'width 0.28s cubic-bezier(0.22,1,0.36,1), height 0.28s cubic-bezier(0.22,1,0.36,1), border-color 0.25s ease, background 0.25s ease, box-shadow 0.25s ease',
          transform: 'translate3d(-100px, -100px, 0) translate(-50%, -50%)',
          backdropFilter: 'blur(1px)', WebkitBackdropFilter: 'blur(1px)',
        }}
      />
      <div
        ref={dotRef}
        style={{
          position: 'fixed', top: 0, left: 0, width: 8, height: 8, borderRadius: '999px',
          background: 'radial-gradient(circle at 35% 35%, #ffffff 0%, #d8ccff 45%, #8b5cf6 100%)',
          boxShadow: '0 0 12px rgba(196, 181, 253, 1), 0 0 28px rgba(139, 92, 246, 0.85)',
          willChange: 'transform',
          transition: 'transform 0.08s ease-out',
          transform: 'translate3d(-100px, -100px, 0) translate(-50%, -50%)',
        }}
      />
      <div
        ref={rippleRef}
        style={{
          position: 'fixed', top: 0, left: 0, width: 90, height: 90, borderRadius: '999px',
          border: '2px solid rgba(196, 181, 253, 0.85)',
          boxShadow: '0 0 30px rgba(139, 92, 246, 0.5)',
          opacity: 0, pointerEvents: 'none',
          transform: 'translate(-50%, -50%) scale(0.2)',
        }}
      />
    </div>
  )
}
