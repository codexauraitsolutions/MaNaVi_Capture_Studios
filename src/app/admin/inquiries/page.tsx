'use client'
import { useEffect, useState, useCallback } from 'react'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabase'

interface Inquiry { id:string; name:string; email:string; phone:string; event_type:string; event_date:string; venue:string; budget:string; message:string; status:string; created_at:string; admin_notes:string }

const STATUS_COLORS: Record<string, string> = {
  new:     'bg-[var(--a-red-soft)] text-[var(--a-red)]',
  read:    'bg-[var(--a-info-soft)] text-[var(--a-info)]',
  replied: 'bg-[var(--a-green-soft)] text-[var(--a-green)]',
  booked:  'bg-[var(--a-gold-soft)] text-[var(--a-gold-text)]',
  closed:  'bg-[var(--a-soft)] text-[var(--a-muted)]',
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

export default function InquiriesPage() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [filter, setFilter]       = useState('all')
  const [selected, setSelected]   = useState<Inquiry | null>(null)
  const [loading, setLoading]     = useState(true)
  const [notes, setNotes]         = useState('')

  const fetchInquiries = useCallback(async () => {
    setLoading(true)
    const headers = await authHeaders()
    const res  = await fetch(
      `/api/inquiries${filter !== 'all' ? `?status=${filter}` : ''}`,
      { headers }
    )
    const data = await res.json()
    setInquiries(data.inquiries || [])
    setLoading(false)
  }, [filter])

  useEffect(() => { fetchInquiries() }, [fetchInquiries])

  const updateStatus = async (id: string, status: string) => {
    const headers = await authHeaders()
    const res = await fetch(`/api/inquiries/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ status }),
    })
    if (res.ok) {
      toast.success(`Marked as ${status}`)
      fetchInquiries()
      if (selected?.id === id) setSelected(s => s ? { ...s, status } : null)
    }
  }

  const saveNotes = async () => {
    if (!selected) return
    const headers = await authHeaders()
    const res = await fetch(`/api/inquiries/${selected.id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ admin_notes: notes }),
    })
    if (res.ok) toast.success('Notes saved')
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="admin-hero">
        <div>
        <h1 className="text-[28px] font-semibold text-[var(--a-text)]">Inquiries</h1>
        <p className="text-[var(--a-muted)] text-[15px] mt-1">{inquiries.length} inquiries</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap mb-6">
        {['all','new','read','replied','booked','closed'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`text-[14px] tracking-[0.5px] uppercase px-4 py-2 rounded transition-colors ${filter===s ? 'bg-[var(--a-primary)] text-[var(--a-on-primary)] font-medium' : 'bg-[var(--a-soft)] text-[var(--a-muted)] hover:text-[var(--a-text-2)]'}`}>
            {s}
          </button>
        ))}
      </div>

      <div className="flex gap-6">
        {/* List */}
        <div className="flex-1 min-w-0 flex flex-col gap-2">
          {loading
            ? <div className="text-[var(--a-muted)] text-center py-20">Loading...</div>
            : inquiries.length === 0
              ? <div className="text-[var(--a-muted)] text-center py-20 text-[15px]">No inquiries found</div>
              : inquiries.map(inq => (
                <button key={inq.id} onClick={() => { setSelected(inq); setNotes(inq.admin_notes || '') }}
                  className={`text-left p-5 rounded-lg border transition-all ${selected?.id===inq.id ? 'border-[var(--a-gold)] bg-[var(--a-gold-soft)]' : 'border-[var(--a-border)] bg-[var(--a-surface)] hover:border-[var(--a-gold)]'}`}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-[15px] font-medium text-[var(--a-text)]">{inq.name}</span>
                        <span className={`text-[13px] uppercase tracking-[0.5px] px-2 py-0.5 rounded ${STATUS_COLORS[inq.status]}`}>{inq.status}</span>
                      </div>
                      <div className="text-[14px] text-[var(--a-muted)] [overflow-wrap:anywhere]">{inq.email} · {inq.event_type}</div>
                      {inq.budget && <div className="text-[14px] text-[var(--a-gold-text)] mt-0.5">Budget: {inq.budget}</div>}
                    </div>
                    <div className="text-[14px] text-[var(--a-muted)] whitespace-nowrap">{new Date(inq.created_at).toLocaleDateString()}</div>
                  </div>
                </button>
              ))
          }
        </div>

        {/* Detail panel */}
        {selected && (
          <div className="fixed inset-0 z-30 overflow-y-auto pb-28 lg:pb-6 lg:w-96 bg-[var(--a-surface)] lg:border border-[var(--a-border)] lg:rounded-xl p-6 lg:sticky lg:inset-auto lg:top-8 lg:h-fit flex flex-col gap-5">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xl font-medium text-[var(--a-text)]">{selected.name}</div>
                <div className={`inline-block text-[13px] uppercase tracking-[0.5px] px-2 py-0.5 rounded mt-1 ${STATUS_COLORS[selected.status]}`}>{selected.status}</div>
              </div>
              <button onClick={() => setSelected(null)} className="text-[var(--a-muted)] hover:text-[var(--a-text)] text-xl">×</button>
            </div>

            <div className="flex flex-col gap-3 text-[15px]">
              {[
                ['Email',       selected.email],
                ['Phone',       selected.phone],
                ['Event Type',  selected.event_type],
                ['Event Date',  selected.event_date],
                ['Venue',       selected.venue],
                ['Budget',      selected.budget],
              ].filter(([,v]) => v).map(([k,v]) => (
                <div key={k} className="flex gap-3">
                  <span className="text-[var(--a-muted)] w-28 shrink-0 text-[14px] uppercase tracking-[0.5px]">{k}</span>
                  <span className="text-[var(--a-text-2)] min-w-0 [overflow-wrap:anywhere]">{v}</span>
                </div>
              ))}
            </div>

            {selected.message && (
              <div>
                <div className="text-[14px] uppercase tracking-[0.5px] text-[var(--a-muted)] mb-2">Message</div>
                <div className="text-[15px] text-[var(--a-text-2)] leading-relaxed bg-[var(--a-soft)] p-3 rounded">{selected.message}</div>
              </div>
            )}

            {/* Notes */}
            <div>
              <div className="text-[14px] uppercase tracking-[0.5px] text-[var(--a-muted)] mb-2">Admin Notes</div>
              <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3}
                className="w-full bg-[var(--a-surface)] border border-[var(--a-border)] rounded p-3 text-[15px] text-[var(--a-text-2)]  focus:outline-none focus:border-[var(--a-gold)] resize-none"
                placeholder="Private notes..."/>
              <button onClick={saveNotes} className="mt-2 text-[14px] tracking-[0.5px] uppercase text-[var(--a-gold-text)] hover:opacity-70 transition-opacity">Save Notes</button>
            </div>

            {/* Status actions */}
            <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--a-border)]">
              {['read','replied','booked','closed'].filter(s => s!==selected.status).map(s => (
                <button key={s} onClick={() => updateStatus(selected.id, s)}
                  className="text-[14px] uppercase tracking-[0.5px] px-3 py-2 rounded bg-[var(--a-soft)] hover:bg-[var(--a-tint)] text-[var(--a-text-2)] hover:text-[var(--a-text)] transition-all">
                  Mark {s}
                </button>
              ))}
              <a href={`mailto:${selected.email}?subject=Re: Your Wedding Photography Inquiry`}
                className="text-[14px] uppercase tracking-[0.5px] px-3 py-2 rounded bg-[var(--a-gold-soft)] text-[var(--a-gold-text)] hover:opacity-80 transition-all">
                Reply via Email
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
