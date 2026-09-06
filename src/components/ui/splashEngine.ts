/* ────────────────────────────────────────────────────────────────────────
   Splash particle engine.

   Pure, time-addressable drawing for the logo reveal: given a scene and a
   timestamp, drawSplashFrame paints exactly that moment. SplashScreen drives
   it from requestAnimationFrame; keeping it a pure function of `now` also
   makes any given moment reproducible for inspection.
   ──────────────────────────────────────────────────────────────────── */

export const BG       = '#164A5C'
export const BG_RGB   = [22, 74, 92]   // the logo PNG's own background, matched exactly
export const LOGO_SRC = '/splash-logo.png'

/**
 * ── THE PACE KNOB ──────────────────────────────────────────────────────
 * Scales the entire reveal — text, drift, resolve, hold, fade — together,
 * so the rhythm never breaks no matter what you set.
 *
 *   1.0 → 5.0s   the original cut (too fast)
 *   1.5 → 7.5s   current: unhurried, lines readable
 *   1.8 → 9.0s   very slow
 *   2.2 → 11.0s  close to the pacing of the reference film
 *
 * This is the only number to touch to change the speed.
 *
 * Why 5s felt rushed: three text lines need roughly a second each just to
 * read, which ate most of the budget and left the points sprinting to catch
 * up. Stretching the whole thing gives the lines room and puts the points
 * back into a genuine drift.
 */
export const SPEED_SCALE = 1.5

/** Everything below is authored against the 5s cut, then scaled. */
const t = (ms: number) => Math.round(ms * SPEED_SCALE)

// Lines that fade through while the points are drifting in. Windows are
// non-overlapping: each is fully faded out before the next begins.
export const BEATS: { text: string; start: number; end: number }[] = [
  { text: 'Something is coming into focus…', start: t(150),  end: t(1350) },
  { text: 'Can you feel it?',                start: t(1400), end: t(2450) },
  { text: 'Are you there?',                  start: t(2500), end: t(3350) },
]
export const BEAT_FADE = t(300)

export const TIMELINE = {
  fieldIn:   t(260),   // teal + dust rise out of black

  // Bands are [points start leaving, every point has arrived]. Each point
  // spends nearly the whole of its own window in flight, which is what makes
  // the motion slow — the curve and the flight time, not the total length.
  // Points set off early and the last land just before the resolve, so
  // something is always drifting while the text plays.
  shield:    [t(300),  t(2700)] as [number, number],   // outer shield outline
  monogram:  [t(600),  t(3000)] as [number, number],   // inner M
  wordmark:  [t(1400), t(3300)] as [number, number],   // "MaNaVi"
  tagline:   [t(1750), t(3450)] as [number, number],   // "CAPTURE STUDIOS"

  resolveAt: t(3400),  // points cross-fade into the crisp logo
  resolveMs: t(450),
  sweepAt:   t(3750),  // light sweep across the finished mark
  sweepMs:   t(450),
  holdUntil: t(4550),  // finished logo breathes before leaving
  fadeMs:    t(450),
}
export const TOTAL = TIMELINE.holdUntil + TIMELINE.fadeMs

/**
 * Whether to honour the visitor's "reduce motion" system setting.
 *
 * Set to false deliberately: the studio wants the particle reveal to play for
 * every visitor, and this machine (like many Windows installs) has Settings →
 * Accessibility → Visual effects → Animation effects switched off, which makes
 * Chrome report prefers-reduced-motion: reduce and skip the animation.
 *
 * The cost is real and worth naming: a small number of visitors turn that
 * setting on because large moving fields can trigger motion sickness or
 * vestibular symptoms. They now get the full reveal anyway.
 *
 * Flip back to true to respect the setting again — REDUCED below is the calm
 * fade-up those visitors would get instead. Either way, ?motion=full and
 * ?motion=reduced force a mode for testing without touching the OS.
 */
export const RESPECT_REDUCED_MOTION = false

/** Calm variant: opacity only, nothing travels across the screen. */
export const REDUCED = {
  fadeInMs:  1700,
  holdUntil: 2450,
  fadeMs:    450,
}
export const REDUCED_TOTAL = REDUCED.holdUntil + REDUCED.fadeMs

export type Particle = {
  sx: number; sy: number        // start position, fraction of the viewport
  tx: number; ty: number        // target position, fraction of the logo box
  rgb: string                   // "r,g,b", prebuilt so the frame loop only appends alpha
  delay: number; dur: number
  size: number
  seed: number
  bow: number                   // sideways bulge so the flight path curves
}
export type Mote = { x: number; y: number; s: number; a: number; seed: number }
export type Layout = { vw: number; vh: number; boxW: number; boxH: number; boxX: number; boxY: number }
export type Frame = { imgOpacity: number; beat: string; beatOpacity: number; sweepT: number }

// Sine ease-in-out: eases away from rest and back into it with no hard
// acceleration at either end. This is the curve that reads as slow motion —
// easeOutCubic launches fast and decelerates, which reads as a snap.
const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2
const easeInOut     = (t: number) => (t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2)
export const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t)

/** Ambient grain that never converges — the field the logo emerges from. */
export function makeDust(small: boolean): Mote[] {
  // The film's field is heavy grain, not a light sprinkle — a sparse scatter
  // over a big desktop screen reads as "nothing there" rather than as dust.
  const n = small ? 520 : 1100
  return Array.from({ length: n }, () => ({
    x: Math.random(), y: Math.random(),
    s: 0.5 + Math.random() * 1.2,
    a: 0.10 + Math.random() * 0.34,
    seed: Math.random() * 1000,
  }))
}

/**
 * Read the logo artwork and keep every pixel that differs from its own
 * background — i.e. the gold ink — as a target point, with its colour.
 * Returns [] if the image cannot be read (e.g. a tainted canvas), in which
 * case the reveal still resolves to the crisp logo on schedule.
 */
export function samplePoints(img: HTMLImageElement, small: boolean) {
  const iw = img.naturalWidth, ih = img.naturalHeight
  if (!iw || !ih) return []

  const off = document.createElement('canvas')
  off.width = iw; off.height = ih
  const octx = off.getContext('2d', { willReadFrequently: true })
  if (!octx) return []
  octx.drawImage(img, 0, 0)

  let data: Uint8ClampedArray
  try {
    data = octx.getImageData(0, 0, iw, ih).data
  } catch {
    return []
  }

  const step = small ? 5 : 4
  const pts: { nx: number; ny: number; r: number; g: number; b: number }[] = []
  for (let y = 0; y < ih; y += step) {
    for (let x = 0; x < iw; x += step) {
      const i = (y * iw + x) * 4
      if (data[i + 3] < 40) continue
      const r = data[i], g = data[i + 1], b = data[i + 2]
      const d = Math.abs(r - BG_RGB[0]) + Math.abs(g - BG_RGB[1]) + Math.abs(b - BG_RGB[2])
      if (d < 60) continue
      pts.push({ nx: x / iw, ny: y / ih, r, g, b })
    }
  }
  return pts
}

/**
 * Give each sampled point a flight plan.
 *
 * Bands, measured from the bottom of the artwork: shield + monogram 34-100%,
 * "MaNaVi" 17-34%, tagline 0-17%. ny is top-down, so shield is ny < 0.66,
 * wordmark < 0.83, tagline above that.
 */
export function makeParticles(pts: ReturnType<typeof samplePoints>): Particle[] {
  if (!pts.length) return []

  const shieldPts = pts.filter(p => p.ny < 0.66)
  // Within the shield the outer outline sits far from the centroid and the M
  // sits near it, so radius reproduces the film's ordering for free.
  let cx = 0, cy = 0
  for (const p of shieldPts) { cx += p.nx; cy += p.ny }
  cx /= (shieldPts.length || 1); cy /= (shieldPts.length || 1)
  let maxR = 0
  for (const p of shieldPts) {
    const r = Math.hypot(p.nx - cx, p.ny - cy)
    if (r > maxR) maxR = r
  }

  return pts.map(p => {
    let band: [number, number]
    let t: number   // 0..1 stagger within the band

    if (p.ny < 0.66) {
      const rad = maxR ? Math.hypot(p.nx - cx, p.ny - cy) / maxR : 1
      band = rad > 0.62 ? TIMELINE.shield : TIMELINE.monogram
      t = rad > 0.62 ? clamp01(1 - rad) : clamp01(1 - rad * 0.8)
    } else if (p.ny < 0.83) {
      band = TIMELINE.wordmark
      t = p.nx                    // the wordmark writes left to right
    } else {
      band = TIMELINE.tagline
      t = p.nx
    }

    // The band gives a window [leave, arriveBy]. Stagger takes up the first
    // third of it; each point then spends ~90% of whatever remains in flight.
    // That keeps every point moving for as long as its window allows, which
    // is what produces the slow drift, and still guarantees it has landed by
    // arriveBy — so nothing is caught mid-flight when the logo resolves.
    const window = band[1] - band[0]
    const delay  = band[0] + t * window * 0.34 + Math.random() * 90
    const dur    = Math.max(420, (band[1] - delay) * (0.88 + Math.random() * 0.12))

    // Start scattered across the whole screen, weighted outward
    const ang = Math.random() * Math.PI * 2
    const rr  = 0.42 + Math.random() * 0.75
    return {
      sx: 0.5 + Math.cos(ang) * rr,
      sy: 0.5 + Math.sin(ang) * rr * 0.8,
      tx: p.nx, ty: p.ny,
      rgb: `${p.r},${p.g},${p.b}`,
      delay,
      dur,
      size: 1.1 + Math.random() * 1.1,
      seed: Math.random() * 1000,
      bow: (Math.random() - 0.5) * 0.22,
    }
  })
}

/** Paint the moment `now` (ms since the splash mounted). */
export function drawSplashFrame(
  ctx: CanvasRenderingContext2D,
  L: Layout,
  particles: Particle[],
  dust: Mote[],
  now: number,
): Frame {
  const { vw, vh, boxW, boxH, boxX, boxY } = L

  ctx.globalCompositeOperation = 'source-over'
  ctx.fillStyle = BG
  ctx.fillRect(0, 0, vw, vh)

  const fieldA = clamp01(now / TIMELINE.fieldIn)

  // Points fade out as the crisp logo fades in
  const resolveT  = clamp01((now - TIMELINE.resolveAt) / TIMELINE.resolveMs)
  const particleA = 1 - easeInOut(resolveT)

  ctx.globalCompositeOperation = 'lighter'

  // Warm bloom behind the mark. It must be gone before the opaque logo lands
  // on top, or the logo's rectangle would cut a hole out of it.
  const glowRamp = clamp01((now - TIMELINE.shield[0]) / (TIMELINE.shield[1] - TIMELINE.shield[0]))
  const glowOut  = 1 - clamp01((now - (TIMELINE.resolveAt - 500)) / 450)
  const glowA    = glowRamp * glowOut * 0.5 * fieldA
  if (glowA > 0.003) {
    const gr = Math.max(boxW, boxH) * 0.95
    const grad = ctx.createRadialGradient(vw / 2, vh / 2, 0, vw / 2, vh / 2, gr)
    grad.addColorStop(0,    `rgba(196,140,66,${0.34 * glowA})`)
    grad.addColorStop(0.45, `rgba(150,110,60,${0.13 * glowA})`)
    grad.addColorStop(1,    'rgba(0,0,0,0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, vw, vh)
  }

  // Ambient dust
  const dustA = fieldA * particleA
  for (const d of dust) {
    const dx = d.x * vw + Math.sin(now / 1400 + d.seed) * 9
    const dy = d.y * vh + Math.cos(now / 1700 + d.seed) * 9
    ctx.fillStyle = 'rgba(198,224,232,' + (Math.round(d.a * dustA * 100) / 100) + ')'
    ctx.fillRect(dx, dy, d.s, d.s)
  }

  // Converging points
  if (particleA > 0.002) {
    for (const p of particles) {
      const prog = clamp01((now - p.delay) / p.dur)
      const e = easeInOutSine(prog)

      const sxp = p.sx * vw, syp = p.sy * vh
      const txp = boxX + p.tx * boxW, typ = boxY + p.ty * boxH

      let x = sxp + (txp - sxp) * e
      let y = syp + (typ - syp) * e
      // Curve the flight so points arc in rather than track dead straight
      const bulge = Math.sin(e * Math.PI) * p.bow
      x += bulge * vw * 0.12
      y += bulge * vh * 0.06

      // Drift and twinkle once landed, so the constellation stays alive
      // instead of freezing into a static dotted outline.
      let twinkle = 1
      if (prog >= 1) {
        x += Math.sin(now / 900 + p.seed) * 0.7
        y += Math.cos(now / 1100 + p.seed) * 0.7
        twinkle = 0.78 + 0.22 * Math.sin(now / 260 + p.seed * 7)
      }

      // Alpha is quantised to 2dp: far fewer distinct colour strings per
      // frame, which the browser's colour parser caches.
      const a = (0.3 + 0.7 * e) * twinkle * particleA * fieldA
      ctx.fillStyle = 'rgba(' + p.rgb + ',' + (Math.round(a * 100) / 100) + ')'
      const s = p.size * (1 + (1 - e) * 0.5)
      ctx.fillRect(x, y, s, s)
    }
  }

  // Text beat for this moment
  let beat = '', beatOpacity = 0
  for (const b of BEATS) {
    if (now >= b.start && now <= b.end) {
      beat = b.text
      beatOpacity = Math.min(
        clamp01((now - b.start) / BEAT_FADE),
        clamp01((b.end - now) / BEAT_FADE),
      )
      break
    }
  }

  return {
    imgOpacity: easeInOut(resolveT),
    beat,
    beatOpacity,
    sweepT: clamp01((now - TIMELINE.sweepAt) / TIMELINE.sweepMs),
  }
}
