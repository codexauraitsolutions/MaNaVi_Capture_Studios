'use client'
// Couple / client picker filled from the Schedule, so names always match the event.
import { useState } from 'react'

export interface ScheduleEvent { id: string; couple_name: string; event_date: string; event_type: string; location?: string; venue?: string; city?: string; status: string }

const OTHER = '__other__'
const dateText = (s: string) => new Date(s + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

export default function CoupleSelect({ id, events, value, onChange, style }: {
  id?: string
  events: ScheduleEvent[]
  value: string
  onChange: (name: string, event?: ScheduleEvent) => void
  style: React.CSSProperties
}) {
  const [typing, setTyping] = useState(false)

  // Newest first, one row per name
  const list = [...events]
    .filter(e => e.status !== 'cancelled')
    .sort((a, b) => b.event_date.localeCompare(a.event_date))
    .filter((e, i, all) => all.findIndex(x => x.couple_name === e.couple_name) === i)
  const known = list.some(e => e.couple_name === value)

  return (
    <div style={{ width: style.width, maxWidth: '100%' }}>
      <select
        id={id} aria-label="Couple or client from Schedule"
        value={typing ? OTHER : value}
        onChange={e => {
          const v = e.target.value
          setTyping(v === OTHER)
          if (v === OTHER) onChange('')
          else onChange(v, list.find(x => x.couple_name === v))
        }}
        style={{ ...style, width: '100%', cursor: 'pointer' }}
      >
        <option value="">Couple / client (optional)</option>
        {!typing && value && !known && <option value={value}>{value}</option>}
        {list.map(e => <option key={e.id} value={e.couple_name}>{e.couple_name} — {dateText(e.event_date)}</option>)}
        <option value={OTHER}>Other — type a name</option>
      </select>
      {typing && (
        <input autoFocus aria-label="Couple or client name" value={value} maxLength={60} onChange={e => onChange(e.target.value)} placeholder="Type the name" style={{ ...style, width: '100%', marginTop: 8 }} />
      )}
    </div>
  )
}
