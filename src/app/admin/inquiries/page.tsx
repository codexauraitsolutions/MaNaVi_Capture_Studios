'use client'
import { useEffect, useState, useCallback } from 'react'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabase'

interface Inquiry { id:string; name:string; email:string; phone:string; event_type:string; event_date:string; venue:string; budget:string; message:string; status:string; created_at:string; admin_notes:string }

const STATUS_COLORS: Record<string, string> = {
  new:     'bg-red-500/20 text-red-400',
  read:    'bg-blue-500/20 text-blue-400',
  replied: 'bg-green-500/20 text-green-400',
  booked:  'bg-[#F5A623]/20 text-[#F5A623]',
  closed:  'bg-white/10 text-white/30',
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
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-white">Inquiries</h1>
        <p className="text-white/40 text-sm mt-1">{inquiries.length} inquiries</p>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap mb-6">
        {['all','new','read','replied','booked','closed'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`text-[11px] tracking-[2px] uppercase px-4 py-2 rounded transition-colors ${filter===s ? 'bg-[#F5A623] text-black font-medium' : 'bg-white/5 text-white/40 hover:text-white/70'}`}>
            {s}
          </button>
        ))}
      </div>

      <div className="flex gap-6">
        {/* List */}
        <div className="flex-1 flex flex-col gap-2">
          {loading
            ? <div className="text-white/30 text-center py-20">Loading...</div>
            : inquiries.length === 0
              ? <div className="text-white/25 text-center py-20 text-sm">No inquiries found</div>
              : inquiries.map(inq => (
                <button key={inq.id} onClick={() => { setSelected(inq); setNotes(inq.admin_notes || '') }}
                  className={`text-left p-5 rounded-lg border transition-all ${selected?.id===inq.id ? 'border-[#F5A623]/40 bg-[#F5A623]/5' : 'border-white/5 bg-[#161616] hover:border-white/10'}`}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium text-white">{inq.name}</span>
                        <span className={`text-[10px] uppercase tracking-[2px] px-2 py-0.5 rounded ${STATUS_COLORS[inq.status]}`}>{inq.status}</span>
                      </div>
                      <div className="text-[12px] text-white/40">{inq.email} · {inq.event_type}</div>
                      {inq.budget && <div className="text-[11px] text-[#F5A623]/70 mt-0.5">Budget: {inq.budget}</div>}
                    </div>
                    <div className="text-[11px] text-white/25 whitespace-nowrap">{new Date(inq.created_at).toLocaleDateString()}</div>
                  </div>
                </button>
              ))
          }
        </div>

        {/* Detail panel */}
        {selected && (
          <div className="w-96 bg-[#161616] border border-white/5 rounded-xl p-6 sticky top-8 h-fit flex flex-col gap-5">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-lg font-medium text-white">{selected.name}</div>
                <div className={`inline-block text-[10px] uppercase tracking-[2px] px-2 py-0.5 rounded mt-1 ${STATUS_COLORS[selected.status]}`}>{selected.status}</div>
              </div>
              <button onClick={() => setSelected(null)} className="text-white/30 hover:text-white text-xl">×</button>
            </div>

            <div className="flex flex-col gap-3 text-sm">
              {[
                ['Email',       selected.email],
                ['Phone',       selected.phone],
                ['Event Type',  selected.event_type],
                ['Event Date',  selected.event_date],
                ['Venue',       selected.venue],
                ['Budget',      selected.budget],
              ].filter(([,v]) => v).map(([k,v]) => (
                <div key={k} className="flex gap-3">
                  <span className="text-white/30 w-20 shrink-0 text-[11px] uppercase tracking-[2px]">{k}</span>
                  <span className="text-white/70">{v}</span>
                </div>
              ))}
            </div>

            {selected.message && (
              <div>
                <div className="text-[11px] uppercase tracking-[2px] text-white/30 mb-2">Message</div>
                <div className="text-sm text-white/60 leading-relaxed bg-white/[0.03] p-3 rounded">{selected.message}</div>
              </div>
            )}

            {/* Notes */}
            <div>
              <div className="text-[11px] uppercase tracking-[2px] text-white/30 mb-2">Admin Notes</div>
              <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3}
                className="w-full bg-[#1C1C1C] border border-white/10 rounded p-3 text-sm text-white/70 placeholder:text-white/20 focus:outline-none focus:border-[#F5A623] resize-none"
                placeholder="Private notes..."/>
              <button onClick={saveNotes} className="mt-2 text-[11px] tracking-[2px] uppercase text-[#F5A623] hover:opacity-70 transition-opacity">Save Notes</button>
            </div>

            {/* Status actions */}
            <div className="flex flex-wrap gap-2 pt-2 border-t border-white/5">
              {['read','replied','booked','closed'].filter(s => s!==selected.status).map(s => (
                <button key={s} onClick={() => updateStatus(selected.id, s)}
                  className="text-[11px] uppercase tracking-[2px] px-3 py-2 rounded bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-all">
                  Mark {s}
                </button>
              ))}
              <a href={`mailto:${selected.email}?subject=Re: Your Wedding Photography Inquiry`}
                className="text-[11px] uppercase tracking-[2px] px-3 py-2 rounded bg-[#F5A623]/10 text-[#F5A623] hover:bg-[#F5A623]/20 transition-all">
                Reply via Email
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
