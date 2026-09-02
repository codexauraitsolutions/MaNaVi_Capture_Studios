'use client'
import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { Booking } from '@/types'
import { supabase } from '@/lib/supabase'

const EVENT_TYPES = ['Wedding','Pre-Wedding Shoot','Engagement','Destination Wedding','Traditional Ceremony','Other']
const STATUSES    = ['confirmed','tentative','completed','cancelled']

const STATUS_COLORS: Record<string,string> = {
  confirmed: '#F5A623', tentative: '#1A5FA8', completed: '#4CAF50', cancelled: '#666',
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
    setForm({ couple_name:b.couple_name, event_type:b.event_type, event_date:b.event_date, location:b.venue||'', city:b.city||'', notes:b.notes||'', status:b.status, show_public:b.show_public })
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

  const inputStyle: React.CSSProperties = { width:'100%', boxSizing:'border-box', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:6, padding:'10px 12px', color:'#E8E8E8', fontSize:13, outline:'none' }
  const labelStyle: React.CSSProperties = { display:'block', fontSize:11, letterSpacing:2, textTransform:'uppercase', color:'rgba(255,255,255,0.35)', marginBottom:6 }

  const now = new Date().toISOString().split('T')[0]
  const upcoming  = bookings.filter(b => b.event_date >= now && b.status !== 'cancelled')
  const past      = bookings.filter(b => b.event_date < now  || b.status === 'cancelled')

  return (
    <div style={{ padding:32, cursor:'default' }}>
      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:28 }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:500, color:'#FAF8F4', marginBottom:4 }}>Schedule</h1>
          <p style={{ fontSize:13, color:'rgba(255,255,255,0.35)' }}>Manage upcoming shoots & weddings</p>
        </div>
        <button onClick={openNew} style={{ background:'#F5A623', border:'none', borderRadius:6, padding:'10px 20px', color:'#0A0A0A', fontWeight:600, fontSize:13, cursor:'pointer', letterSpacing:1 }}>
          + Add Event
        </button>
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12, marginBottom:28 }}>
        {[
          { label:'Upcoming', val: upcoming.length, color:'#F5A623' },
          { label:'Confirmed',val: upcoming.filter(b=>b.status==='confirmed').length, color:'#4CAF50' },
          { label:'Tentative', val: upcoming.filter(b=>b.status==='tentative').length, color:'#1A5FA8' },
        ].map(s => (
          <div key={s.label} style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:8, padding:'16px 20px' }}>
            <div style={{ fontSize:28, fontWeight:700, color:s.color, lineHeight:1 }}>{s.val}</div>
            <div style={{ fontSize:11, color:'rgba(255,255,255,0.3)', marginTop:4, letterSpacing:2, textTransform:'uppercase' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Upcoming Events */}
      {loading ? (
        <div style={{ textAlign:'center', padding:40, color:'rgba(255,255,255,0.3)' }}>Loading...</div>
      ) : (
        <>
          <h3 style={{ fontSize:12, letterSpacing:3, textTransform:'uppercase', color:'rgba(255,255,255,0.3)', marginBottom:12 }}>
            Upcoming ({upcoming.length})
          </h3>
          {upcoming.length === 0 ? (
            <div style={{ textAlign:'center', padding:'40px 20px', border:'1px dashed rgba(255,255,255,0.08)', borderRadius:8, color:'rgba(255,255,255,0.25)', fontSize:13, marginBottom:28 }}>
              No upcoming events. Click "+ Add Event" to add your first booking.
            </div>
          ) : (
            <div style={{ marginBottom:28 }}>
              {upcoming.map(b => (
                <div key={b.id} style={{ display:'flex', alignItems:'center', gap:0, marginBottom:8, background:'rgba(255,255,255,0.025)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:6, overflow:'hidden' }}>
                  {/* Color bar */}
                  <div style={{ width:4, alignSelf:'stretch', background:STATUS_COLORS[b.status]||'#F5A623' }}/>
                  {/* Date */}
                  <div style={{ width:72, textAlign:'center', padding:'12px 8px', borderRight:'1px solid rgba(255,255,255,0.05)', flexShrink:0 }}>
                    <div style={{ fontSize:20, fontWeight:700, color:STATUS_COLORS[b.status]||'#F5A623', lineHeight:1 }}>
                      {new Date(b.event_date+'T00:00:00').toLocaleDateString('en-IN',{day:'2-digit'})}
                    </div>
                    <div style={{ fontSize:9, letterSpacing:2, color:'rgba(255,255,255,0.3)', textTransform:'uppercase' }}>
                      {new Date(b.event_date+'T00:00:00').toLocaleDateString('en-IN',{month:'short'}).toUpperCase()}
                    </div>
                  </div>
                  {/* Info */}
                  <div style={{ flex:1, padding:'12px 16px' }}>
                    <div style={{ fontSize:15, color:'#FAF8F4', fontWeight:400, marginBottom:3 }}>{b.couple_name}</div>
                    <div style={{ fontSize:11, color:'rgba(255,255,255,0.3)' }}>
                      {b.event_type}
                      {(b.venue||b.city) && ` · 📍 ${[b.venue,b.city].filter(Boolean).join(', ')}`}
                    </div>
                  </div>
                  {/* Status badge */}
                  <div style={{ padding:'4px 10px', background:`${STATUS_COLORS[b.status]||'#F5A623'}18`, borderRadius:4, marginRight:16, fontSize:10, letterSpacing:2, textTransform:'uppercase', color:STATUS_COLORS[b.status]||'#F5A623' }}>
                    {b.status}
                  </div>
                  {/* Public toggle */}
                  <div style={{ marginRight:12, fontSize:11, color: b.show_public ? '#4CAF50' : 'rgba(255,255,255,0.2)' }}>
                    {b.show_public ? '👁 Public' : '🔒 Hidden'}
                  </div>
                  {/* Actions */}
                  <div style={{ display:'flex', gap:4, padding:'0 12px', flexShrink:0 }}>
                    <button onClick={()=>openEdit(b)} style={{ background:'rgba(255,255,255,0.06)', border:'none', borderRadius:4, padding:'6px 12px', color:'rgba(255,255,255,0.6)', fontSize:12, cursor:'pointer' }}>Edit</button>
                    <button onClick={()=>handleDelete(b.id)} disabled={deleting===b.id} style={{ background:'rgba(231,76,60,0.1)', border:'none', borderRadius:4, padding:'6px 10px', color:'#e74c3c', fontSize:12, cursor:'pointer' }}>
                      {deleting===b.id?'...':'Del'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Past/Cancelled */}
          {past.length > 0 && (
            <>
              <h3 style={{ fontSize:12, letterSpacing:3, textTransform:'uppercase', color:'rgba(255,255,255,0.2)', marginBottom:12, marginTop:8 }}>
                Past / Cancelled ({past.length})
              </h3>
              {past.map(b => (
                <div key={b.id} style={{ display:'flex', alignItems:'center', gap:0, marginBottom:6, background:'rgba(255,255,255,0.01)', border:'1px solid rgba(255,255,255,0.04)', borderRadius:6, overflow:'hidden', opacity:0.55 }}>
                  <div style={{ width:4, alignSelf:'stretch', background:'rgba(255,255,255,0.1)' }}/>
                  <div style={{ flex:1, padding:'10px 16px', fontSize:13, color:'rgba(255,255,255,0.4)' }}>
                    <span style={{ marginRight:12 }}>{formatDate(b.event_date)}</span>
                    <span style={{ marginRight:12 }}>{b.couple_name}</span>
                    <span style={{ fontSize:11 }}>{b.event_type}</span>
                  </div>
                  <div style={{ display:'flex', gap:4, padding:'0 12px' }}>
                    <button onClick={()=>openEdit(b)} style={{ background:'rgba(255,255,255,0.05)', border:'none', borderRadius:4, padding:'5px 10px', color:'rgba(255,255,255,0.4)', fontSize:11, cursor:'pointer' }}>Edit</button>
                    <button onClick={()=>handleDelete(b.id)} style={{ background:'rgba(231,76,60,0.08)', border:'none', borderRadius:4, padding:'5px 8px', color:'#e74c3c', fontSize:11, cursor:'pointer' }}>Del</button>
                  </div>
                </div>
              ))}
            </>
          )}
        </>
      )}

      {/* Add/Edit Modal */}
      {showForm && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.75)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000, cursor:'default' }} onClick={e=>{ if(e.target===e.currentTarget) setShowForm(false) }}>
          <div style={{ background:'#1A1A1A', border:'1px solid rgba(255,255,255,0.1)', borderRadius:12, padding:32, width:'100%', maxWidth:520, maxHeight:'90vh', overflowY:'auto' }}>
            <h2 style={{ fontSize:18, fontWeight:500, color:'#FAF8F4', marginBottom:24 }}>
              {editing ? 'Edit Event' : 'Add New Event'}
            </h2>
            <form onSubmit={handleSave}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'18px 16px' }}>
                <div style={{ gridColumn:'1/-1' }}>
                  <label style={labelStyle}>Couple Name *</label>
                  <input style={inputStyle} placeholder="e.g. Priya & Arjun" required value={form.couple_name} onChange={e=>set('couple_name',e.target.value)}
                    onFocus={e=>e.target.style.borderColor='#F5A623'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.1)'}/>
                </div>
                <div>
                  <label style={labelStyle}>Event Date *</label>
                  <input style={{ ...inputStyle, colorScheme:'dark' }} type="date" required value={form.event_date} onChange={e=>set('event_date',e.target.value)}
                    onFocus={e=>e.target.style.borderColor='#F5A623'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.1)'}/>
                </div>
                <div>
                  <label style={labelStyle}>Event Type</label>
                  <select style={{ ...inputStyle, cursor:'pointer' }} value={form.event_type} onChange={e=>set('event_type',e.target.value)}>
                    {EVENT_TYPES.map(t=><option key={t} value={t} style={{ background:'#1A1A1A' }}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Venue / Location</label>
                  <input style={inputStyle} placeholder="e.g. Taj Hotel" value={form.location} onChange={e=>set('venue',e.target.value)}
                    onFocus={e=>e.target.style.borderColor='#F5A623'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.1)'}/>
                </div>
                <div>
                  <label style={labelStyle}>City</label>
                  <input style={inputStyle} placeholder="e.g. Hyderabad" value={form.city} onChange={e=>set('city',e.target.value)}
                    onFocus={e=>e.target.style.borderColor='#F5A623'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.1)'}/>
                </div>
                <div>
                  <label style={labelStyle}>Status</label>
                  <select style={{ ...inputStyle, cursor:'pointer' }} value={form.status} onChange={e=>set('status',e.target.value)}>
                    {STATUSES.map(s=><option key={s} value={s} style={{ background:'#1A1A1A', textTransform:'capitalize' }}>{s}</option>)}
                  </select>
                </div>
                <div style={{ gridColumn:'1/-1' }}>
                  <label style={labelStyle}>Notes (private)</label>
                  <textarea style={{ ...inputStyle, resize:'none', height:72 }} placeholder="Internal notes..." value={form.notes} onChange={e=>set('notes',e.target.value)}/>
                </div>
                <div style={{ gridColumn:'1/-1', display:'flex', alignItems:'center', gap:10 }}>
                  <input type="checkbox" id="show_public" checked={form.show_public as boolean} onChange={e=>set('show_public',e.target.checked)} style={{ width:16, height:16, cursor:'pointer', accentColor:'#F5A623' }}/>
                  <label htmlFor="show_public" style={{ ...labelStyle, margin:0, cursor:'pointer', color:'rgba(255,255,255,0.5)', textTransform:'none', letterSpacing:0, fontSize:13 }}>
                    Show on website (public)
                  </label>
                </div>
              </div>
              <div style={{ display:'flex', gap:10, marginTop:24 }}>
                <button type="button" onClick={()=>setShowForm(false)} style={{ flex:1, padding:'11px', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:6, color:'rgba(255,255,255,0.5)', fontSize:13, cursor:'pointer' }}>
                  Cancel
                </button>
                <button type="submit" disabled={saving} style={{ flex:2, padding:'11px', background:saving?'rgba(245,166,35,0.5)':'#F5A623', border:'none', borderRadius:6, color:'#0A0A0A', fontWeight:600, fontSize:13, cursor:saving?'wait':'pointer' }}>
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
