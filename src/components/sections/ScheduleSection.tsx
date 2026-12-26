'use client'
import { useEffect, useState } from 'react'
import type { PublicBooking } from '@/lib/supabase'

const STATUS_COLOR: Record<string, string> = {
  confirmed: '#F5A623',
  tentative: '#1A5FA8',
  completed: '#4CAF50',
  cancelled: '#555',
}

const EVENT_ICONS: Record<string, string> = {
  'Wedding': '💍',
  'Pre-Wedding Shoot': '📸',
  'Engagement': '💑',
  'Destination Wedding': '✈️',
  'Traditional Ceremony': '🪔',
  'Cinematic Video': '🎬',
  'Cinema Trailer / Teaser': '🎞️',
  'Podcast': '🎙️',
  'Birthday / Family Function': '🎂',
  'Corporate Event': '🏢',
  'Brand / Product Shoot': '🛍️',
  'Reels / Social Media': '📱',
  'Other': '📷',
}

function formatDateFull(s: string) {
  const d = new Date(s + 'T00:00:00')
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).toUpperCase()
}

function formatDateShort(s: string) {
  const d = new Date(s + 'T00:00:00')
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

function getMonthLabel(s: string) {
  return new Date(s + 'T00:00:00').toLocaleDateString('en-IN', { month: 'short' }).toUpperCase()
}

function countdown(s: string) {
  const today = new Date(); today.setHours(0,0,0,0)
  const ev = new Date(s + 'T00:00:00')
  const d = Math.round((ev.getTime() - today.getTime()) / 86400000)
  if (d === 0) return { label: 'Today!', urgent: true }
  if (d === 1) return { label: 'Tomorrow', urgent: true }
  if (d <= 7)  return { label: `In ${d} days`, urgent: true }
  if (d <= 30) return { label: `${d} days away`, urgent: false }
  if (d < 60)  return { label: `${Math.round(d/7)} weeks away`, urgent: false }
  return { label: `${Math.round(d/30)} months away`, urgent: false }
}

// Fixed dot positions along the S-curve for up to 8 events
// These match the SVG wave path: viewBox="0 0 1200 300"
const WAVE_POSITIONS = [
  { x: 120, y: 240 },  // bottom left
  { x: 270, y: 130 },  // ascending
  { x: 380, y: 65  },  // top peak 1
  { x: 500, y: 130 },  // descending
  { x: 600, y: 240 },  // valley
  { x: 720, y: 130 },  // ascending
  { x: 860, y: 65  },  // top peak 2
  { x: 1000, y: 200 }, // descending to bottom right
]

// Month label positions (below each dot, offset based on y)
function getMonthY(y: number) {
  return y > 180 ? y + 38 : y - 36
}

const ROAD_PATH = 'M 20,240 C 80,240 140,240 180,180 C 220,120 240,60 320,60 C 400,60 420,120 460,180 C 500,240 540,240 600,240 C 660,240 700,240 740,180 C 780,120 800,60 880,60 C 960,60 980,120 1020,180 C 1060,240 1100,240 1180,240'

export default function ScheduleSection({ bookings }: { bookings: PublicBooking[] }) {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('[data-dot]') && !(e.target as HTMLElement).closest('#sched-popup')) {
        setActive(null)
      }
    }
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [])

  if (!bookings || bookings.length === 0) return null

  const visible = bookings.slice(0, 8)
  const pts = WAVE_POSITIONS.slice(0, visible.length)

  const activeBooking = visible.find(b => b.id === active) || null

  // Collect unique month labels
  const monthsSeen = new Set<string>()
  const monthLabels: { label: string; x: number; y: number }[] = []
  visible.forEach((b, i) => {
    const m = getMonthLabel(b.event_date)
    if (!monthsSeen.has(m)) {
      monthsSeen.add(m)
      monthLabels.push({ label: m, x: pts[i].x, y: getMonthY(pts[i].y) })
    }
  })

  return (
    <section
      id="schedule"
      style={{
        paddingTop: 'clamp(72px,11vw,100px)', paddingBottom: 'clamp(56px,8vw,70px)',
        background: 'linear-gradient(180deg,#0A0A0A 0%,#0C1018 60%,#0A0A0A 100%)',
        position: 'relative', overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div className="px-page" style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14, fontSize: 'clamp(9px,2.4vw,10px)', letterSpacing: 'clamp(3px,1.2vw,6px)', textTransform: 'uppercase', color: '#F5A623' }}>
          <span style={{ width: 32, height: 1, background: '#F5A623', display: 'block', flexShrink: 0 }} />
          Upcoming Events
        </div>
        <h2 style={{ fontFamily: 'var(--font-cormorant)', fontWeight: 300, fontSize: 'clamp(32px,8vw,64px)', color: '#FAF8F4', lineHeight: 1.08, margin: 0 }}>
          Our <em style={{ fontStyle: 'italic', color: '#F5A623' }}>Booking</em> Roadmap
        </h2>
      </div>

      {/* ── Desktop / tablet: the S-curve roadmap ───────────────────────
          A 1200x300 viewBox scaled to a 375px screen makes the dots ~6px
          across and the labels unreadable, so phones get the list below
          instead of a shrunken copy of this.                            */}
      <div className="hidden md:block" style={{ position: 'relative', width: '100%' }}>
        <svg width="100%" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMid meet" style={{ display: 'block', overflow: 'visible' }}>
          <defs>
            <marker id="sc-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M2 1L8 5L2 9" fill="none" stroke="rgba(245,166,35,0.55)" strokeWidth="1.5" strokeLinecap="round"/>
            </marker>
          </defs>

          {/* S-curve road — 3 layers for depth */}
          <path d={ROAD_PATH} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="64" strokeLinecap="round"/>
          <path d={ROAD_PATH} fill="none" stroke="#0C1018" strokeWidth="56" strokeLinecap="round"/>
          <path
            d={ROAD_PATH} fill="none" stroke="rgba(245,166,35,0.22)" strokeWidth="2"
            strokeDasharray="14 10" strokeLinecap="round" markerEnd="url(#sc-arr)"
          />

          {/* Month labels */}
          {monthLabels.map((ml) => (
            <text key={ml.label} x={ml.x} y={ml.y} textAnchor="middle"
              style={{ fontSize: 11, letterSpacing: 4, fill: 'rgba(255,255,255,0.2)', fontFamily: 'var(--font-jost,sans-serif)', textTransform: 'uppercase' }}>
              {ml.label}
            </text>
          ))}

          {/* Event dots */}
          {visible.map((b, i) => {
            const { x, y } = pts[i]
            const col = STATUS_COLOR[b.status] || '#F5A623'
            const isActive = active === b.id
            return (
              <g key={b.id} data-dot={b.id} style={{ cursor: 'pointer' }}
                onClick={(e) => { e.stopPropagation(); setActive(prev => prev === b.id ? null : b.id) }}>
                {isActive && <circle cx={x} cy={y} r={26} fill="none" stroke={col} strokeWidth={1} opacity={0.4} />}
                <circle cx={x} cy={y} r={20} fill={`${col}18`} stroke={col} strokeWidth={isActive ? 2 : 1.5} />
                <circle cx={x} cy={y} r={8} fill={col} />
                <text x={x} y={y - 28} textAnchor="middle"
                  style={{ fontSize: 13, fill: isActive ? '#FAF8F4' : 'rgba(255,255,255,0.55)', fontFamily: 'var(--font-jost,sans-serif)', fontWeight: '400' }}>
                  {formatDateShort(b.event_date)}
                </text>
              </g>
            )
          })}
        </svg>

        {/* Popup card — centered over the SVG */}
        {activeBooking && (
          <div
            id="sched-popup"
            onClick={e => e.stopPropagation()}
            style={{
              position: 'absolute', left: '50%', top: '50%',
              transform: 'translate(-50%, -55%)',
              width: 'min(300px, calc(100vw - 40px))',
              background: '#0D1520',
              border: '1px solid rgba(245,166,35,0.3)',
              borderRadius: 14,
              padding: '24px 26px 22px',
              zIndex: 30,
              boxShadow: '0 12px 60px rgba(0,0,0,0.85)',
              animation: 'scPopIn 0.18s cubic-bezier(0.34,1.56,0.64,1)',
            }}
          >
            <button onClick={() => setActive(null)} aria-label="Close"
              style={{ position: 'absolute', top: 8, right: 10, background: 'none', border: 'none', color: 'rgba(255,255,255,0.25)', fontSize: 18, cursor: 'pointer', lineHeight: 1, width: 32, height: 32 }}>
              ×
            </button>

            <div style={{ fontSize: 11, letterSpacing: 3, color: '#F5A623', marginBottom: 10, fontFamily: 'var(--font-jost,sans-serif)' }}>
              {formatDateFull(activeBooking.event_date)}
            </div>
            <div style={{ fontFamily: 'var(--font-cormorant)', fontSize: 26, fontStyle: 'italic', color: '#FAF8F4', lineHeight: 1.15, marginBottom: 16, overflowWrap: 'anywhere' }}>
              {activeBooking.couple_name}
            </div>
            {(activeBooking.venue || activeBooking.city) && (
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 8 }}>
                <span style={{ fontSize: 14 }}>📍</span>
                <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', fontFamily: 'var(--font-jost,sans-serif)', overflowWrap: 'anywhere' }}>
                  {[activeBooking.venue, activeBooking.city].filter(Boolean).join(', ')}
                </span>
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
              <span style={{ fontSize: 14 }}>{EVENT_ICONS[activeBooking.event_type] || '📷'}</span>
              <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', fontFamily: 'var(--font-jost,sans-serif)' }}>
                {activeBooking.event_type}
              </span>
            </div>
            <div style={{
              display: 'inline-block', fontSize: 10, letterSpacing: 3, textTransform: 'uppercase',
              padding: '5px 14px', borderRadius: 5, marginBottom: 12,
              background: `${STATUS_COLOR[activeBooking.status] || '#F5A623'}20`,
              color: STATUS_COLOR[activeBooking.status] || '#F5A623',
              border: `1px solid ${STATUS_COLOR[activeBooking.status] || '#F5A623'}50`,
              fontFamily: 'var(--font-jost,sans-serif)',
            }}>
              {activeBooking.status}
            </div>
            <div style={{
              fontSize: 12, letterSpacing: 3, textTransform: 'uppercase',
              color: countdown(activeBooking.event_date).urgent ? '#F5A623' : 'rgba(255,255,255,0.22)',
              fontFamily: 'var(--font-jost,sans-serif)',
            }}>
              {countdown(activeBooking.event_date).label}
            </div>
          </div>
        )}
      </div>

      {/* ── Phones: the same data as a readable vertical timeline ─────── */}
      <div className="md:hidden px-page" style={{ position: 'relative' }}>
        {/* The rail the markers sit on */}
        <span style={{ position: 'absolute', left: 'calc(var(--page-x) + 7px)', top: 20, bottom: 20, width: 1, background: 'linear-gradient(to bottom, transparent, rgba(245,166,35,0.25) 8%, rgba(245,166,35,0.25) 92%, transparent)' }}/>
        <ol style={{ listStyle: 'none', margin: 0, padding: 0, position: 'relative' }}>
        {visible.map(b => {
          const col = STATUS_COLOR[b.status] || '#F5A623'
          const cd  = countdown(b.event_date)
          return (
            <li key={b.id} style={{ display: 'flex', gap: 16, marginBottom: 14 }}>
              <div style={{ width: 15, flexShrink: 0, display: 'flex', justifyContent: 'center', paddingTop: 20 }}>
                <span style={{ width: 15, height: 15, borderRadius: '50%', background: `${col}22`, border: `1.5px solid ${col}`, display: 'block', position: 'relative', zIndex: 1 }}/>
              </div>
              <div style={{ flex: 1, minWidth: 0, background: 'rgba(13,21,32,0.85)', border: '1px solid rgba(245,166,35,0.14)', borderRadius: 12, padding: '16px 18px' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10, marginBottom: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 11, letterSpacing: 3, color: '#F5A623', fontFamily: 'var(--font-jost,sans-serif)' }}>
                    {formatDateFull(b.event_date)}
                  </span>
                  <span style={{ fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', color: cd.urgent ? '#F5A623' : 'rgba(255,255,255,0.28)', fontFamily: 'var(--font-jost,sans-serif)' }}>
                    {cd.label}
                  </span>
                </div>
                <div style={{ fontFamily: 'var(--font-cormorant)', fontSize: 22, fontStyle: 'italic', color: '#FAF8F4', lineHeight: 1.2, marginBottom: 10, overflowWrap: 'anywhere' }}>
                  {b.couple_name}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px', fontSize: 12, color: 'rgba(255,255,255,0.42)', fontFamily: 'var(--font-jost,sans-serif)' }}>
                  {(b.venue || b.city) && (
                    <span style={{ overflowWrap: 'anywhere' }}>📍 {[b.venue, b.city].filter(Boolean).join(', ')}</span>
                  )}
                  <span>{EVENT_ICONS[b.event_type] || '📷'} {b.event_type}</span>
                </div>
                <div style={{
                  display: 'inline-block', marginTop: 12, fontSize: 9, letterSpacing: 3, textTransform: 'uppercase',
                  padding: '4px 12px', borderRadius: 5,
                  background: `${col}20`, color: col, border: `1px solid ${col}50`,
                  fontFamily: 'var(--font-jost,sans-serif)',
                }}>
                  {b.status}
                </div>
              </div>
            </li>
          )
        })}
        </ol>
      </div>

      {/* Legend + CTA */}
      <div className="px-page" style={{ paddingTop: 16, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px 24px', borderTop: '1px solid rgba(255,255,255,0.05)', marginTop: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#F5A623' }} />
          <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)', letterSpacing: 2, textTransform: 'uppercase', fontFamily: 'var(--font-jost,sans-serif)' }}>Confirmed</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#1A5FA8' }} />
          <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)', letterSpacing: 2, textTransform: 'uppercase', fontFamily: 'var(--font-jost,sans-serif)' }}>Tentative</span>
        </div>
        <a href="#contact" style={{ marginLeft: 'auto', fontSize: 10, color: 'rgba(245,166,35,0.55)', letterSpacing: 3, textTransform: 'uppercase', textDecoration: 'none', fontFamily: 'var(--font-jost,sans-serif)', whiteSpace: 'nowrap' }}>
          Book Your Date →
        </a>
      </div>

      <style>{`
        @keyframes scPopIn {
          from { opacity: 0; transform: translate(-50%, -55%) scale(0.88); }
          to   { opacity: 1; transform: translate(-50%, -55%) scale(1); }
        }
      `}</style>
    </section>
  )
}
