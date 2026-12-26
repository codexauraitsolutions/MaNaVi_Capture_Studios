'use client'
import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { Booking } from '@/types'
import { supabase } from '@/lib/supabase'
import { SITE } from '@/lib/seo'
import { canReview } from '@/lib/feedback'
import { EVENT_TYPES } from '@/lib/services'

const STATUSES    = ['confirmed','tentative','completed','cancelled']

const STATUS_COLORS: Record<string,string> = {
  confirmed: 'var(--a-gold-text)', tentative: 'var(--a-info)', completed: 'var(--a-green)', cancelled: 'var(--a-muted)',
}

const empty = { couple_name:'', event_type:'Wedding', event_date:'', location:'', city:'', notes:'', status:'confirmed', show_public:true }

function formatDate(s: string) {
  const d = new Date(s + 'T00:00:00')
  return d.toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })
}

// ── Auth helper ───────────────────────────────────────────────
async function authHeaders() {
  const { data: { session } } = await supabase.auth.getSession()
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${session?.access_token ?? ''}`,
  }
}
// ─────────────────────────────────────────────────────────────

export default function ScheduleAdminPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading,  setLoading]  = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [saving,   setSaving]   = useState(false)
  const [editing,  setEditing]  = useState<Booking | null>(null)
  const [form,     setForm]     = useState(empty)
  const [deleting, setDeleting] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const headers = await authHeaders()
    const r = await fetch('/api/bookings', { headers })
    const d = await r.json()
    setBookings(d.data || [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const openNew = () => { setEditing(null); setForm(empty); setShowForm(true) }
  const openEdit = (b: Booking) => {
    setEditing(b)
    setForm({ couple_name:b.couple_name, event_type:b.event_type, event_date:b.event_date, location:b.location||b.venue||'', city:b.city||'', notes:b.notes||'', status:b.status, show_public:b.show_public })
    setShowForm(true)
  }

  const set = (k: string, v: string | boolean) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const headers = await authHeaders()
    const url    = editing ? `/api/bookings/${editing.id}` : '/api/bookings'
    const method = editing ? 'PUT' : 'POST'
    const r = await fetch(url, { method, headers, body: JSON.stringify(form) })
    const d = await r.json()
    if (d.success) {
      toast.success(editing ? 'Event updated!' : 'Event added!')
      setShowForm(false)
      load()
    } else {
      toast.error(d.message || 'Failed to save')
    }
    setSaving(false)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this booking?')) return
    setDeleting(id)
    const headers = await authHeaders()
    const r = await fetch(`/api/bookings/${id}`, { method:'DELETE', headers })
    const d = await r.json()
    if (d.success) { toast.success('Deleted'); load() }
    else toast.error('Delete failed')
    setDeleting(null)
  }

  const copyFeedbackLink = (b: Booking) => {
    const link = `${SITE}/feedback?e=${b.id}`
    navigator.clipboard.writeText(link).then(() => toast.success(`Link copied for ${b.couple_name}`), () => toast.error(`Copy this link: ${link}`))
  }

  const inputStyle: React.CSSProperties = { width:'100%', boxSizing:'border-box', background:'var(--a-soft)', border:'1px solid var(--a-border)', borderRadius:6, padding:'10px 12px', color:'var(--a-text)', fontSize:15, outline:'none' }
  const labelStyle: React.CSSProperties = { display:'block', fontSize:14, letterSpacing:0.5, textTransform:'uppercase', color:'var(--a-muted)', marginBottom:6 }

  const now = new Date().toISOString().split('T')[0]
  const upcoming  = bookings.filter(b => b.event_date >= now && b.status !== 'cancelled' && b.status !== 'completed')
  const done      = bookings.filter(b => b.status === 'completed' || (b.event_date < now && b.status !== 'cancelled')).reverse()
  const cancelled = bookings.filter(b => b.status === 'cancelled').reverse()

  const eventRow = (b: Booking) => (
    <div key={b.id} className="admin-event" style={{ display:'flex', alignItems:'center', gap:0, marginBottom:8, background:'var(--a-surface)', border:'1px solid var(--a-border)', borderLeft:`5px solid ${STATUS_COLORS[b.status]||'var(--a-primary)'}`, borderRadius:10, overflow:'hidden', boxShadow:'var(--a-shadow)' }}>
      {/* Date */}
      <div style={{ width:88, textAlign:'center', padding:'12px 8px', borderRight:'1px solid var(--a-border)', flexShrink:0 }}>
        <div style={{ fontSize:22, fontWeight:700, color:STATUS_COLORS[b.status]||'var(--a-gold-text)', lineHeight:1 }}>
          {new Date(b.event_date+'T00:00:00').toLocaleDateString('en-IN',{day:'2-digit'})}
        </div>
        <div style={{ fontSize:13, letterSpacing:0.5, color:'var(--a-muted)', textTransform:'uppercase' }}>
          {new Date(b.event_date+'T00:00:00').toLocaleDateString('en-IN',{month:'short', year:'numeric'}).toUpperCase()}
        </div>
      </div>
      {/* Info */}
      <div className="admin-event-info" style={{ flex:1, minWidth:0, padding:'12px 16px' }}>
        <div style={{ fontSize:17, color:'var(--a-text)', fontWeight:400, marginBottom:3 }}>{b.couple_name}</div>
        <div style={{ fontSize:14, color:'var(--a-muted)' }}>
          {b.event_type}
          {(b.location||b.venue||b.city) && ` · 📍 ${[b.location||b.venue,b.city].filter(Boolean).join(', ')}`}
        </div>
      </div>
      {/* Status badge */}
      <div style={{ padding:'4px 10px', background:`color-mix(in srgb, ${STATUS_COLORS[b.status]||'var(--a-primary)'} 10%, white)`, borderRadius:4, margin:'0 16px', fontSize:13, letterSpacing:0.5, textTransform:'uppercase', color:STATUS_COLORS[b.status]||'var(--a-gold-text)' }}>
        {b.status}
      </div>
      {/* Public toggle */}
      <div style={{ marginRight:12, fontSize:14, color: b.show_public ? 'var(--a-green)' : 'var(--a-muted)' }}>
        {b.show_public ? '👁 Public' : '🔒 Hidden'}
      </div>
      {/* Actions */}
      <div className="admin-event-actions" style={{ display:'flex', gap:4, padding:'0 12px', flexShrink:0 }}>
        {canReview(b) && (
          <button onClick={()=>copyFeedbackLink(b)} title="Copy this client's own feedback link" style={{ background:'var(--a-gold-soft)', border:'none', borderRadius:4, padding:'6px 12px', color:'var(--a-gold-text)', fontSize:14, cursor:'pointer' }}>Feedback Link</button>
        )}
        <button onClick={()=>openEdit(b)} style={{ background:'var(--a-soft)', border:'none', borderRadius:4, padding:'6px 12px', color:'var(--a-text-2)', fontSize:14, cursor:'pointer' }}>Edit</button>
        <button onClick={()=>handleDelete(b.id)} disabled={deleting===b.id} style={{ background:'var(--a-red-soft)', border:'none', borderRadius:4, padding:'6px 10px', color:'var(--a-red)', fontSize:14, cursor:'pointer' }}>
          {deleting===b.id?'...':'Del'}
        </button>
      </div>
    </div>
  )

  return (
    <div style={{ padding:'clamp(16px, 4vw, 32px)', cursor:'default' }}>
      {/* Header */}
      <div className="admin-hero">
        <div>
          <h1 style={{ fontSize:28, fontWeight:500, color:'var(--a-text)', marginBottom:4 }}>Schedule</h1>
          <p style={{ fontSize:15, color:'var(--a-muted)' }}>Manage upcoming shoots & weddings</p>
        </div>
        <button onClick={openNew} style={{ background:'var(--a-primary)', border:'none', borderRadius:6, padding:'10px 20px', color:'var(--a-on-primary)', fontWeight:600, fontSize:15, cursor:'pointer', letterSpacing:1 }}>
          + Add Event
        </button>
      </div>

      {/* Stats */}
      <div className="admin-stats">
        {[
          { label:'Upcoming', val: upcoming.length, color:'var(--a-gold-text)' },
          { label:'Confirmed',val: upcoming.filter(b=>b.status==='confirmed').length, color:'var(--a-primary)' },
          { label:'Tentative', val: upcoming.filter(b=>b.status==='tentative').length, color:'var(--a-info)' },
          { label:'Completed', val: bookings.filter(b=>b.status==='completed').length, color:'var(--a-green)' },
        ].map(s => (
          <div key={s.label} className="admin-stat" style={{ '--c':s.color, padding:'18px 22px' } as React.CSSProperties}>
            <div style={{ fontSize:34, fontWeight:700, color:s.color, lineHeight:1 }}>{s.val}</div>
            <div style={{ fontSize:14, color:'var(--a-text-2)', marginTop:4, letterSpacing:0.5, textTransform:'uppercase' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Upcoming Events */}
      {loading ? (
        <div style={{ textAlign:'center', padding:40, color:'var(--a-muted)' }}>Loading...</div>
      ) : (
        <>
          <h3 style={{ fontSize:14, letterSpacing:1, textTransform:'uppercase', color:'var(--a-muted)', marginBottom:12 }}>
            Upcoming ({upcoming.length})
          </h3>
          {upcoming.length === 0 ? (
            <div style={{ textAlign:'center', padding:'40px 20px', border:'1px dashed var(--a-border)', borderRadius:8, color:'var(--a-muted)', fontSize:15, marginBottom:28 }}>
              No upcoming events. Click &quot;+ Add Event&quot; to add your first booking.
            </div>
          ) : (
            <div style={{ marginBottom:28 }}>
              {upcoming.map(eventRow)}
            </div>
          )}

          {[{ title:'Completed & past', list:done }, { title:'Cancelled', list:cancelled }].map(g => g.list.length > 0 && (
            <div key={g.title} style={{ marginBottom:28 }}>
              <h3 style={{ fontSize:14, letterSpacing:1, textTransform:'uppercase', color:'var(--a-muted)', marginBottom:12 }}>
                {g.title} ({g.list.length})
              </h3>
              {g.list.map(eventRow)}
            </div>
          ))}
        </>
      )}

      {/* Add/Edit Modal */}
      {showForm && (
        <div style={{ position:'fixed', inset:0, background:'var(--a-overlay)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000, cursor:'default', padding:16 }} onClick={e=>{ if(e.target===e.currentTarget) setShowForm(false) }}>
          <div style={{ background:'var(--a-surface)', border:'1px solid var(--a-border)', borderRadius:12, padding:'clamp(20px, 5vw, 32px)', width:'100%', maxWidth:520, maxHeight:'85vh', overflowY:'auto' }}>
            <h2 style={{ fontSize:20, fontWeight:500, color:'var(--a-text)', marginBottom:24 }}>
              {editing ? 'Edit Event' : 'Add New Event'}
            </h2>
            <form onSubmit={handleSave}>
              <div className="admin-cols-2">
                <div style={{ gridColumn:'1/-1' }}>
                  <label style={labelStyle}>Couple / Client Name *</label>
                  <input style={inputStyle} placeholder="e.g. Priya & Arjun" required value={form.couple_name} onChange={e=>set('couple_name',e.target.value)}
                    onFocus={e=>e.target.style.borderColor='var(--a-gold)'} onBlur={e=>e.target.style.borderColor='var(--a-border)'}/>
                </div>
                <div>
                  <label style={labelStyle}>Event Date *</label>
                  <input style={{ ...inputStyle, colorScheme:'light' }} type="date" required value={form.event_date} onChange={e=>set('event_date',e.target.value)}
                    onFocus={e=>e.target.style.borderColor='var(--a-gold)'} onBlur={e=>e.target.style.borderColor='var(--a-border)'}/>
                </div>
                <div>
                  <label style={labelStyle}>Event Type</label>
                  <select style={{ ...inputStyle, cursor:'pointer' }} value={form.event_type} onChange={e=>set('event_type',e.target.value)}>
                    {EVENT_TYPES.map(t=><option key={t} value={t} style={{ background:'var(--a-surface)' }}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Venue / Location</label>
                  <input style={inputStyle} placeholder="e.g. Taj Hotel" value={form.location} onChange={e=>set('location',e.target.value)}
                    onFocus={e=>e.target.style.borderColor='var(--a-gold)'} onBlur={e=>e.target.style.borderColor='var(--a-border)'}/>
                </div>
                <div>
                  <label style={labelStyle}>City</label>
                  <input style={inputStyle} placeholder="e.g. Hyderabad" value={form.city} onChange={e=>set('city',e.target.value)}
                    onFocus={e=>e.target.style.borderColor='var(--a-gold)'} onBlur={e=>e.target.style.borderColor='var(--a-border)'}/>
                </div>
                <div>
                  <label style={labelStyle}>Status</label>
                  <select style={{ ...inputStyle, cursor:'pointer' }} value={form.status} onChange={e=>set('status',e.target.value)}>
                    {STATUSES.map(s=><option key={s} value={s} style={{ background:'var(--a-surface)', textTransform:'capitalize' }}>{s}</option>)}
                  </select>
                </div>
                <div style={{ gridColumn:'1/-1' }}>
                  <label style={labelStyle}>Notes (private)</label>
                  <textarea style={{ ...inputStyle, resize:'none', height:72 }} placeholder="Internal notes..." value={form.notes} onChange={e=>set('notes',e.target.value)}/>
                </div>
                <div style={{ gridColumn:'1/-1', display:'flex', alignItems:'center', gap:10 }}>
                  <input type="checkbox" id="show_public" checked={form.show_public as boolean} onChange={e=>set('show_public',e.target.checked)} style={{ width:16, height:16, cursor:'pointer', accentColor:'var(--a-primary)' }}/>
                  <label htmlFor="show_public" style={{ ...labelStyle, margin:0, cursor:'pointer', color:'var(--a-text-2)', textTransform:'none', letterSpacing:0, fontSize:15 }}>
                    Show on website (public)
                  </label>
                </div>
              </div>
              <div style={{ display:'flex', gap:10, marginTop:24 }}>
                <button type="button" onClick={()=>setShowForm(false)} style={{ flex:1, padding:'11px', background:'var(--a-soft)', border:'1px solid var(--a-border)', borderRadius:6, color:'var(--a-text-2)', fontSize:15, cursor:'pointer' }}>
                  Cancel
                </button>
                <button type="submit" disabled={saving} style={{ flex:2, padding:'11px', background:'var(--a-primary)', opacity:saving?0.6:1, border:'none', borderRadius:6, color:'var(--a-on-primary)', fontWeight:600, fontSize:15, cursor:saving?'wait':'pointer' }}>
                  {saving ? 'Saving...' : (editing ? 'Update Event' : 'Add Event')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
