'use client'
import { useEffect, useState } from 'react'

const BG = '#164A5C'

// The logo art splits into three bands (measured from the source image):
// the shield/monogram mark, the "MaNaVi" wordmark, and the "Capture Studios" tagline.
// Each band is revealed in turn so the logo feels like it's assembling, not popping in at once.
const STAGES = [
  { bottom: 34, height: 66 }, // shield + monogram
  { bottom: 17, height: 17 }, // "MaNaVi"
  { bottom: 0,  height: 17 }, // "Capture Studios"
]

const STAGE_DELAY    = 1300  // ms between each band starting its reveal
const STAGE_DURATION = 2400  // ms each band takes to reveal
const START_DELAY    = 200
const HOLD_MS         = 1300
const FADE_MS         = 1300

const lastStageEnd = START_DELAY + STAGE_DELAY * (STAGES.length - 1) + STAGE_DURATION

export default function SplashScreen() {
  const [show, setShow]       = useState(true)
  const [entered, setEntered] = useState(false)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    const t0 = setTimeout(() => setEntered(true), 40)
    const t1 = setTimeout(() => setLeaving(true), lastStageEnd + HOLD_MS)
    const t2 = setTimeout(() => {
      setShow(false)
      document.body.style.overflow = ''
    }, lastStageEnd + HOLD_MS + FADE_MS)
    return () => {
      clearTimeout(t0); clearTimeout(t1); clearTimeout(t2)
      document.body.style.overflow = ''
    }
  }, [])

  if (!show) return null

  return (
    <div style={{
      position:'fixed', inset:0, zIndex:9999,
      display:'flex', alignItems:'center', justifyContent:'center',
      background: BG,
      opacity: leaving ? 0 : 1,
      transition:`opacity ${FADE_MS}ms ease`,
      pointerEvents: leaving ? 'none' : 'auto',
      overflow:'hidden',
    }}>
      <div style={{
        position:'relative',
        width:'min(70vw, 420px)',
        lineHeight:0,
      }}>
        {/* Static logo — never scaled/clipped directly, so no resampling artifacts */}
        <img
          src="/splash-logo.png"
          alt="MaNaVi Capture Studios"
          style={{
            display:'block',
            width:'100%',
            height:'auto',
            border:'none',
            outline:'none',
            verticalAlign:'top',
          }}
        />

        {/* One curtain per band, each shrinking away in turn so the logo assembles piece by piece */}
        {STAGES.map((s, i) => {
          const isFirst = i === 0
          const isLast  = i === STAGES.length - 1
          const closedHeight = isFirst ? `calc(${s.height}% + 2px)` : `${s.height}%`
          return (
            <div key={i} style={{
              position:'absolute',
              left:-2, right:-2,
              bottom: isLast ? -2 : `${s.bottom}%`,
              background: BG,
              height: entered ? '0%' : closedHeight,
              transition: `height ${STAGE_DURATION}ms cubic-bezier(0.16,1,0.3,1)`,
              transitionDelay: `${START_DELAY + i * STAGE_DELAY}ms`,
            }}/>
          )
        })}
      </div>
    </div>
  )
}
