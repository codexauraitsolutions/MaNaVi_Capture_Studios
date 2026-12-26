'use client'
import { useState } from 'react'
import Link from 'next/link'
import type { FeedbackClient } from '@/lib/feedback'

const NOT_LISTED = 'other'
const WORDS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent']
const field: React.CSSProperties = { width: '100%', boxSizing: 'border-box', background: '#161616', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 4, padding: '14px', fontSize: 16, color: '#FAF8F4', colorScheme: 'dark' }
const label: React.CSSProperties = { display: 'block', fontSize: 14, color: 'rgba(250,248,244,0.75)', marginBottom: 8 }

export default function FeedbackForm({ clients, ownId, alreadySent }: { clients: FeedbackClient[]; ownId?: string; alreadySent: boolean }) {
  const [who, setWho]         = useState(ownId ?? (clients.length ? '' : NOT_LISTED))
  const [name, setName]       = useState('')
  const [rating, setRating]   = useState(0)
  const [message, setMessage] = useState('')
  const [website, setWebsite] = useState('')
  const [busy, setBusy]       = useState(false)
  const [error, setError]     = useState('')
  const [sent, setSent]       = useState<null | { live: boolean }>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!rating) { setError('Please choose a star rating'); return }
    setBusy(true); setError('')
    try {
      const res = await fetch('/api/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ booking_id: who === NOT_LISTED ? null : who, name, rating, message, website }) })
      const d = await res.json()
      if (d.success) setSent({ live: d.live })
      else setError(d.message || 'Something went wrong. Please try again.')
    } catch { setError('No connection. Please check your internet and try again.') }
    finally { setBusy(false) }
  }

  if (sent || alreadySent) {
    return (
      <div role="status" style={{ textAlign: 'center', maxWidth: 460, marginTop: 'clamp(48px,12vw,96px)' }}>
        <h1 className="font-cormorant font-light text-cream" style={{ fontSize: 'clamp(34px,9vw,52px)', lineHeight: 1.1 }}>Thank <em className="italic text-gold">You</em></h1>
        <p className="font-jost" style={{ fontSize: 16, lineHeight: 1.8, color: 'rgba(250,248,244,0.7)', margin: '18px 0 32px' }}>
          {!sent ? 'We already have your feedback for this event.' : sent.live ? 'Your words are now on our website.' : 'We have received your feedback. It will appear on our website once we have checked it.'}
        </p>
        <Link href="/" className="text-gold" style={{ fontSize: 15 }}>Visit our website</Link>
      </div>
    )
  }

  return (
    <form onSubmit={submit} style={{ width: '100%', maxWidth: 520, marginTop: 'clamp(32px,7vw,56px)' }}>
      <h1 className="font-cormorant font-light text-cream" style={{ fontSize: 'clamp(34px,9vw,52px)', lineHeight: 1.1, textAlign: 'center' }}>How Was <em className="italic text-gold">Your Experience?</em></h1>
      <p className="font-jost" style={{ fontSize: 16, lineHeight: 1.7, color: 'rgba(250,248,244,0.65)', textAlign: 'center', margin: '14px 0 36px' }}>Your words help other couples choose us.</p>

      <div style={{ marginBottom: 24 }}>
        <label htmlFor="f-who" style={label}>Your name</label>
        <select id="f-who" required style={field} value={who} onChange={e => setWho(e.target.value)}>
          {!ownId && <option value="">Choose your name</option>}
          {clients.map(c => <option key={c.id} value={c.id}>{c.name} ({c.event})</option>)}
          {!ownId && <option value={NOT_LISTED}>My name is not listed</option>}
        </select>
        {who === NOT_LISTED && <input aria-label="Type your name" required maxLength={80} autoComplete="name" placeholder="Type your name" style={{ ...field, marginTop: 10 }} value={name} onChange={e => setName(e.target.value)} />}
      </div>

      <fieldset style={{ border: 'none', marginBottom: 24 }}>
        <legend style={label}>Your rating</legend>
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 4 }}>
          {[1, 2, 3, 4, 5].map(n => (
            <button key={n} type="button" aria-label={`${n} star${n > 1 ? 's' : ''}`} aria-pressed={rating === n} onClick={() => { setRating(n); setError('') }}
              style={{ width: 48, height: 48, fontSize: 36, lineHeight: 1, background: 'none', border: 'none', cursor: 'pointer', color: n <= rating ? '#F5A623' : 'rgba(255,255,255,0.28)' }}>★</button>
          ))}
          <span style={{ fontSize: 15, color: '#F5A623', marginLeft: 8 }}>{WORDS[rating]}</span>
        </div>
      </fieldset>

      <div style={{ marginBottom: 8 }}>
        <label htmlFor="f-message" style={label}>Your feedback</label>
        <textarea id="f-message" required minLength={10} maxLength={600} rows={5} style={{ ...field, resize: 'vertical' }} placeholder="What did you like about our work?" value={message} onChange={e => setMessage(e.target.value)} />
        <div style={{ textAlign: 'right', fontSize: 13, color: 'rgba(250,248,244,0.55)' }}>{message.length}/600</div>
      </div>
      <input tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={website} onChange={e => setWebsite(e.target.value)} style={{ position: 'absolute', left: -9999, width: 1, height: 1 }} />

      <p aria-live="polite" style={{ color: '#FF9B8A', fontSize: 15, minHeight: 24 }}>{error}</p>
      <button type="submit" disabled={busy} className="btn-diamond bg-gold text-dark font-jost" style={{ width: '100%', padding: 18, border: 'none', fontSize: 16, fontWeight: 600, cursor: 'pointer', opacity: busy ? 0.6 : 1 }}>{busy ? 'Sending...' : 'Send Feedback'}</button>
      <p style={{ fontSize: 14, lineHeight: 1.6, color: 'rgba(250,248,244,0.6)', textAlign: 'center', marginTop: 16 }}>Your name, event and feedback will be shown on our website.</p>
    </form>
  )
}
