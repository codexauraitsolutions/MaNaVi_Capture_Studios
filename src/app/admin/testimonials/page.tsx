'use client'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabase'
import { EVENT_TYPES } from '@/lib/services'

import { Testimonial } from '@/types'
import { SITE } from '@/lib/seo'

const FEEDBACK_LINK = `${SITE}/feedback`
const SHARE_TEXT = `Thank you for choosing MaNaVi Capture Studios! Please share your feedback here: ${FEEDBACK_LINK}`
const EMPTY = { couple_name:'', event_type:'Wedding', location:'', event_date:'', message:'', rating:5, avatar_url:'' }

async function authHeaders() {
  const { data: { session } } = await supabase.auth.getSession()
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${session?.access_token ?? ''}`,
  }
}

export default function TestimonialsPage() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [form, setForm] = useState(EMPTY)
  const [editing, setEditing] = useState<string|null>(null)
  const [loading, setLoading] = useState(true)

  const fetch_ = async () => {
    setLoading(true)
    const res = await fetch('/api/testimonials', { headers: await authHeaders(), cache: 'no-store' })
    const d   = await res.json()
    setTestimonials(d.testimonials || [])
    setLoading(false)
  }
  useEffect(() => { fetch_() }, [])

  const save = async () => {
    if (!form.couple_name || !form.message) return toast.error('Name and message required')
    const url    = editing ? `/api/testimonials/${editing}` : '/api/testimonials'
    const method = editing ? 'PUT' : 'POST'
    const res    = await fetch(url, { method, headers: await authHeaders(), body: JSON.stringify(form) })
    const d      = await res.json()
    if (d.success) { toast.success(editing ? 'Updated' : 'Added'); setForm(EMPTY); setEditing(null); fetch_() }
    else toast.error(d.message)
  }

  const delete_ = async (id: string) => {
    if (!confirm('Delete this testimonial?')) return
    const res = await fetch(`/api/testimonials/${id}`, { method:'DELETE', headers: await authHeaders() })
    if ((await res.json()).success) { toast.success('Deleted'); fetch_() }
  }

  const toggle = async (t: Testimonial) => {
    await fetch(`/api/testimonials/${t.id}`, { method:'PUT', headers: await authHeaders(), body: JSON.stringify({...t, active:!t.active}) })
    fetch_()
  }

  const inputClass = "w-full bg-[var(--a-surface)] border border-[var(--a-border)] rounded px-3 py-2.5 text-[15px] text-[var(--a-text-2)]  focus:outline-none focus:border-[var(--a-gold)]"

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="admin-hero">
        <div>
          <h1 className="text-[28px] font-semibold text-[var(--a-text)]">Testimonials</h1>
          <p className="text-[var(--a-muted)] text-[15px] mt-1">Kind words shown on your website</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => navigator.clipboard.writeText(FEEDBACK_LINK).then(() => toast.success('Feedback link copied'), () => toast.error(`Copy this link: ${FEEDBACK_LINK}`))}
            className="bg-[var(--a-primary)] text-[var(--a-on-primary)] text-[15px] font-semibold px-5 py-2.5 rounded-md">Copy Feedback Link</button>
          <a href={`https://wa.me/?text=${encodeURIComponent(SHARE_TEXT)}`} target="_blank" rel="noreferrer"
            className="bg-[var(--a-soft)] text-[var(--a-text)] text-[15px] font-semibold px-5 py-2.5 rounded-md">Send on WhatsApp</a>
        </div>
      </div>

      {/* Form */}
      <div className="bg-[var(--a-surface)] border border-[var(--a-border)] rounded-xl p-6 mb-8">
        <h2 className="text-[15px] font-medium text-[var(--a-text-2)] uppercase tracking-[0.5px] mb-5">{editing ? 'Edit' : 'Add'} Testimonial</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input className={inputClass} placeholder="Couple Name *" value={form.couple_name} onChange={e => setForm(f=>({...f,couple_name:e.target.value}))}/>
          <select className={inputClass + ' bg-[var(--a-surface)]'} value={form.event_type} onChange={e => setForm(f=>({...f,event_type:e.target.value}))}>
            {EVENT_TYPES.map(t => <option key={t} value={t} className="bg-[var(--a-surface)]">{t}</option>)}
          </select>
          <input className={inputClass} placeholder="Location (e.g. Hyderabad)" value={form.location} onChange={e => setForm(f=>({...f,location:e.target.value}))}/>
          <input className={inputClass} placeholder="Event Date (e.g. Jan 2024)" value={form.event_date} onChange={e => setForm(f=>({...f,event_date:e.target.value}))}/>
          <div className="sm:col-span-2">
            <textarea className={inputClass + ' resize-none'} rows={3} placeholder="Their message *" value={form.message} onChange={e => setForm(f=>({...f,message:e.target.value}))}/>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[var(--a-muted)] text-[15px]">Rating:</span>
            {[1,2,3,4,5].map(n => (
              <button key={n} onClick={() => setForm(f=>({...f,rating:n}))}
                className={`text-[28px] transition-opacity ${n<=form.rating ? 'opacity-100' : 'opacity-20'}`}>★</button>
            ))}
          </div>
        </div>
        <div className="flex gap-3 mt-4">
          <button onClick={save} className="bg-[var(--a-primary)] text-[var(--a-on-primary)] text-[14px] font-medium tracking-[0.5px] uppercase px-6 py-2.5 rounded hover:bg-[var(--a-primary-dark)] transition-colors">
            {editing ? 'Update' : 'Add Testimonial'}
          </button>
          {editing && <button onClick={() => { setEditing(null); setForm(EMPTY) }} className="bg-[var(--a-soft)] text-[var(--a-text-2)] text-[14px] uppercase tracking-[0.5px] px-6 py-2.5 rounded hover:bg-[var(--a-soft)] transition-colors">Cancel</button>}
        </div>
      </div>

      {/* List */}
      {loading
        ? <div className="text-[var(--a-muted)] text-center py-20">Loading...</div>
        : (
          <div className="flex flex-col gap-3">
            {testimonials.map(t => (
              <div key={t.id} className={`bg-[var(--a-surface)] border rounded-lg p-5 flex flex-col sm:flex-row gap-4 sm:gap-5 items-start ${t.active ? 'border-[var(--a-border)]' : 'border-[var(--a-border)] opacity-50'}`}>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-2">
                    <span className="font-medium text-[var(--a-text)]">{t.couple_name}</span>
                    <span className="text-[13px] uppercase tracking-[0.5px] text-[var(--a-muted)] bg-[var(--a-soft)] px-2 py-0.5 rounded">{t.event_type}</span>
                    <span className="text-[var(--a-gold-text)] text-[15px]">{'★'.repeat(t.rating)}</span>
                  </div>
                  <div className="text-[14px] text-[var(--a-muted)] mb-2">{t.location} · {t.event_date}</div>
                  <p className="text-[15px] text-[var(--a-text-2)] italic">&quot;{t.message}&quot;</p>
                </div>
                <div className="flex sm:flex-col flex-wrap gap-2 shrink-0">
                  <button onClick={() => { setEditing(t.id); setForm(t as unknown as typeof EMPTY); window.scrollTo({ top: 0, behavior: 'smooth' }) }} className="text-[14px] uppercase tracking-[0.5px] px-3 py-1.5 rounded bg-[var(--a-soft)] hover:bg-[var(--a-tint)] text-[var(--a-text-2)] transition-all">Edit</button>
                  <button onClick={() => toggle(t)} className={`text-[14px] uppercase tracking-[0.5px] px-3 py-1.5 rounded transition-all ${t.active ? 'bg-[var(--a-green-soft)] text-[var(--a-green)]' : 'bg-[var(--a-soft)] text-[var(--a-muted)]'}`}>{t.active ? 'Shown' : 'Hidden'}</button>
                  <button onClick={() => delete_(t.id)} className="text-[14px] uppercase tracking-[0.5px] px-3 py-1.5 rounded bg-[var(--a-red-soft)] text-[var(--a-red)] hover:bg-[var(--a-red-soft)] transition-all">Delete</button>
                </div>
              </div>
            ))}
          </div>
        )
      }
    </div>
  )
}
