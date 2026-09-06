'use client'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabase'

import { Testimonial } from '@/types'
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
    const res = await fetch('/api/testimonials')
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

  const inputClass = "w-full bg-[#1C1C1C] border border-white/10 rounded px-3 py-2.5 text-sm text-white/80 placeholder:text-white/20 focus:outline-none focus:border-[#F5A623]"

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h1 className="text-2xl font-semibold text-white mb-8">Testimonials</h1>

      {/* Form */}
      <div className="bg-[#161616] border border-white/5 rounded-xl p-6 mb-8">
        <h2 className="text-sm font-medium text-white/60 uppercase tracking-[2px] mb-5">{editing ? 'Edit' : 'Add'} Testimonial</h2>
        <div className="grid grid-cols-2 gap-4">
          <input className={inputClass} placeholder="Couple Name *" value={form.couple_name} onChange={e => setForm(f=>({...f,couple_name:e.target.value}))}/>
          <select className={inputClass + ' bg-[#1C1C1C]'} value={form.event_type} onChange={e => setForm(f=>({...f,event_type:e.target.value}))}>
            {['Wedding','Pre-Wedding Shoot','Engagement','Destination Wedding'].map(t => <option key={t} value={t} className="bg-[#1C1C1C]">{t}</option>)}
          </select>
          <input className={inputClass} placeholder="Location (e.g. Hyderabad)" value={form.location} onChange={e => setForm(f=>({...f,location:e.target.value}))}/>
          <input className={inputClass} placeholder="Event Date (e.g. Jan 2024)" value={form.event_date} onChange={e => setForm(f=>({...f,event_date:e.target.value}))}/>
          <div className="col-span-2">
            <textarea className={inputClass + ' resize-none'} rows={3} placeholder="Their message *" value={form.message} onChange={e => setForm(f=>({...f,message:e.target.value}))}/>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-white/40 text-sm">Rating:</span>
            {[1,2,3,4,5].map(n => (
              <button key={n} onClick={() => setForm(f=>({...f,rating:n}))}
                className={`text-2xl transition-opacity ${n<=form.rating ? 'opacity-100' : 'opacity-20'}`}>★</button>
            ))}
          </div>
        </div>
        <div className="flex gap-3 mt-4">
          <button onClick={save} className="bg-[#F5A623] text-black text-xs font-medium tracking-[2px] uppercase px-6 py-2.5 rounded hover:bg-[#C8861A] transition-colors">
            {editing ? 'Update' : 'Add Testimonial'}
          </button>
          {editing && <button onClick={() => { setEditing(null); setForm(EMPTY) }} className="bg-white/5 text-white/50 text-xs uppercase tracking-[2px] px-6 py-2.5 rounded hover:bg-white/10 transition-colors">Cancel</button>}
        </div>
      </div>

      {/* List */}
      {loading
        ? <div className="text-white/30 text-center py-20">Loading...</div>
        : (
          <div className="flex flex-col gap-3">
            {testimonials.map(t => (
              <div key={t.id} className={`bg-[#161616] border rounded-lg p-5 flex gap-5 items-start ${t.active ? 'border-white/5' : 'border-white/5 opacity-50'}`}>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-medium text-white">{t.couple_name}</span>
                    <span className="text-[10px] uppercase tracking-[2px] text-white/30 bg-white/5 px-2 py-0.5 rounded">{t.event_type}</span>
                    <span className="text-[#F5A623] text-sm">{'★'.repeat(t.rating)}</span>
                  </div>
                  <div className="text-[11px] text-white/30 mb-2">{t.location} · {t.event_date}</div>
                  <p className="text-sm text-white/55 italic">"{t.message}"</p>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <button onClick={() => { setEditing(t.id); setForm(t as unknown as typeof EMPTY) }} className="text-[11px] uppercase tracking-[2px] px-3 py-1.5 rounded bg-white/5 hover:bg-white/10 text-white/50 transition-all">Edit</button>
                  <button onClick={() => toggle(t)} className={`text-[11px] uppercase tracking-[2px] px-3 py-1.5 rounded transition-all ${t.active ? 'bg-green-500/10 text-green-400' : 'bg-white/5 text-white/30'}`}>{t.active ? 'Shown' : 'Hidden'}</button>
                  <button onClick={() => delete_(t.id)} className="text-[11px] uppercase tracking-[2px] px-3 py-1.5 rounded bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all">Delete</button>
                </div>
              </div>
            ))}
          </div>
        )
      }
    </div>
  )
}
