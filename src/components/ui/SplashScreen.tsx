'use client'
import { useEffect, useRef, useState } from 'react'
import {
  BG, LOGO_SRC, TIMELINE, TOTAL,
  RESPECT_REDUCED_MOTION, REDUCED, REDUCED_TOTAL,
  makeDust, makeParticles, samplePoints, drawSplashFrame,
  type Particle, type Mote, type Layout,
} from './splashEngine'

/* ────────────────────────────────────────────────────────────────────────
   Particle logo reveal.

   Dust drifts across a deep-teal field, gathers, and converges onto the
   logo's own artwork as a constellation of points — shield outline first,
   then the inner monogram, then the wordmark and tagline. The points
   resolve into the crisp logo, and a light sweep crosses it.

   Target points are sampled from the real /splash-logo.png at runtime, so
   the animation always matches the artwork; there is no second copy of the
   logo to keep in sync.

   The reference film runs 60s; this plays the same arc in 5s. The motion
   still reads slow because points are drifting continuously from 0.3s to
   3.45s, each spending 1.0-2.4s in flight on a sine ease-in-out. Slowness
   comes from flight time and curve, not from the length of the splash.
   See TIMELINE in ./splashEngine.
   ──────────────────────────────────────────────────────────────────── */

export default function SplashScreen() {
  const [show, setShow]       = useState(true)
  const [leaving, setLeaving] = useState(false)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imgRef    = useRef<HTMLImageElement>(null)
  const textRef   = useRef<HTMLDivElement>(null)
  const sweepRef  = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.scrollTo(0, 0)

    let raf = 0
    let cancelled = false
    const timers: ReturnType<typeof setTimeout>[] = []

    const release = () => {
      setShow(false)
      document.body.style.overflow = prevOverflow
    }
    const teardown = () => {
      timers.forEach(clearTimeout)
      document.body.style.overflow = prevOverflow
    }

    // Calm reveal: the logo fades up in place. Nothing travels across the
    // screen, so it stays within a reduced-motion request while still being
    // a reveal rather than the logo simply being there.
    const calmReveal = () => {
      const el = imgRef.current
      if (el) {
        el.style.transition = `opacity ${REDUCED.fadeInMs}ms cubic-bezier(0.4, 0, 0.2, 1)`
        // One tick late so the browser has a 0 to transition away from
        timers.push(setTimeout(() => { el.style.opacity = '1' }, 40))
        // CSS transitions are suspended in a background tab just as rAF is, so
        // drop the transition and pin the logo up once the fade should be done.
        timers.push(setTimeout(() => {
          el.style.transition = 'none'
          el.style.opacity = '1'
        }, REDUCED.fadeInMs + 120))
      }
      timers.push(setTimeout(() => setLeaving(true), REDUCED.holdUntil))
      timers.push(setTimeout(release, REDUCED_TOTAL))
      return teardown
    }

    // ?motion=full / ?motion=reduced previews either mode without touching
    // the OS setting — handy, since the system toggle is easy to forget about.
    const forced = new URLSearchParams(window.location.search).get('motion')
    const wantsReduced =
      forced === 'full'    ? false :
      forced === 'reduced' ? true  :
      RESPECT_REDUCED_MOTION && window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (wantsReduced) return calmReveal()

    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return calmReveal()

    let dpr = 1
    let logoAspect = 484 / 500
    const L: Layout = { vw: 0, vh: 0, boxW: 0, boxH: 0, boxX: 0, boxY: 0 }

    const layout = () => {
      // A backgrounded or not-yet-painted tab can report 0 here; fall back so
      // the canvas is never sized 0x0 and the geometry stays sane.
      L.vw = window.innerWidth  || document.documentElement.clientWidth  || 1024
      L.vh = window.innerHeight || document.documentElement.clientHeight || 768
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width  = Math.round(L.vw * dpr)
      canvas.height = Math.round(L.vh * dpr)
      canvas.style.width  = L.vw + 'px'
      canvas.style.height = L.vh + 'px'
      // Must match the <img> box below exactly, so the points land on the logo
      L.boxW = Math.min(L.vw * 0.72, 420)
      L.boxH = L.boxW * logoAspect
      L.boxX = (L.vw - L.boxW) / 2
      L.boxY = (L.vh - L.boxH) / 2

      // The lines now play while the mark is already assembling, so they sit
      // below the logo box rather than dead centre — measured, because a fixed
      // percentage lands on top of the logo on a short laptop screen.
      if (textRef.current) {
        const below = L.boxY + L.boxH + 34
        textRef.current.style.top = Math.min(below, L.vh - 72) + 'px'
      }
    }
    layout()

    let particles: Particle[] = []
    let dust: Mote[] = makeDust(L.vw < 640)

    const start = performance.now()

    const img = new Image()
    img.decoding = 'async'
    const onSampled = () => {
      if (cancelled || !img.naturalWidth) return
      logoAspect = img.naturalHeight / img.naturalWidth
      layout()
      particles = makeParticles(samplePoints(img, L.vw < 640))
    }
    img.onload = onSampled
    img.src = LOGO_SRC
    if (img.complete && img.naturalWidth) onSampled()

    const onResize = () => { layout(); dust = makeDust(L.vw < 640) }
    window.addEventListener('resize', onResize)

    const frame = () => {
      if (cancelled) return
      const now = performance.now() - start

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const f = drawSplashFrame(ctx, L, particles, dust, now)

      if (imgRef.current) imgRef.current.style.opacity = String(f.imgOpacity)

      if (textRef.current) {
        const el = textRef.current
        if (el.textContent !== f.beat) el.textContent = f.beat
        el.style.opacity = String(f.beatOpacity * 0.85)
        el.style.transform = `translateX(-50%) translateY(${(1 - f.beatOpacity) * 8}px)`
      }

      if (sweepRef.current) {
        const st = f.sweepT
        sweepRef.current.style.opacity = st > 0 && st < 1 ? String(Math.sin(st * Math.PI)) : '0'
        sweepRef.current.style.transform = `translateX(${-70 + st * 170}%)`
      }

      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    // The frame loop is the only thing that raises the logo's opacity, and
    // requestAnimationFrame does not run while a tab is in the background. A
    // visitor who opens the site in a background tab and switches to it would
    // otherwise find a blank field. This guarantees the logo is up by the time
    // the reveal is meant to be finished, whether or not a frame ever ran.
    timers.push(setTimeout(() => {
      if (imgRef.current) imgRef.current.style.opacity = '1'
    }, TIMELINE.resolveAt + TIMELINE.resolveMs))

    timers.push(setTimeout(() => setLeaving(true), TIMELINE.holdUntil))
    timers.push(setTimeout(release, TOTAL))

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      teardown()
    }
  }, [])

  if (!show) return null

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: BG,
        opacity: leaving ? 0 : 1,
        transition: `opacity ${TIMELINE.fadeMs}ms cubic-bezier(0.4, 0, 0.2, 1)`,
        pointerEvents: leaving ? 'none' : 'auto',
        overflow: 'hidden',
      }}
    >
      <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, display: 'block' }} />

      {/* The real artwork, faded in once the points have landed. It is never
          scaled or clipped, so it stays pixel-clean. */}
      <img
        ref={imgRef}
        src={LOGO_SRC}
        alt="MaNaVi Capture Studios"
        style={{
          position: 'absolute',
          top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 'min(72vw, 420px)',
          maxWidth: '100%',
          height: 'auto',
          display: 'block',
          opacity: 0,
        }}
      />

      {/* Text beats */}
      <div
        ref={textRef}
        style={{
          position: 'absolute',
          top: '50%', left: '50%',          // top is re-measured in layout()
          transform: 'translateX(-50%)',
          width: 'min(86vw, 620px)',
          textAlign: 'center',
          fontFamily: 'var(--font-cormorant), Georgia, serif',
          fontStyle: 'italic',
          fontSize: 'clamp(16px, 4.2vw, 24px)',
          letterSpacing: '0.02em',
          color: 'rgba(240,248,250,0.92)',
          opacity: 0,
          pointerEvents: 'none',
          textShadow: '0 2px 18px rgba(0,0,0,0.35)',
        }}
      />

      {/* Diagonal light sweep */}
      <div
        ref={sweepRef}
        style={{
          position: 'absolute', top: '-25%', left: 0,
          width: '100%', height: '150%',
          background: 'linear-gradient(102deg, transparent 41%, rgba(226,244,252,0.30) 50%, transparent 59%)',
          mixBlendMode: 'screen',
          opacity: 0,
          pointerEvents: 'none',
        }}
      />
    </div>
  )
}
