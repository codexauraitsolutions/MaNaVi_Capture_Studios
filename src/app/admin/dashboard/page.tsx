'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabase'

interface Stats {
  images: number
  testimonials: number
  inquiries: number
  newInquiries: number
  recent: { id:string, name:string, event_type:string, status:string, created_at:string }[]
}

// Loaded through the secured /api/stats route, not during server rendering:
// AdminAuthGuard only runs in the browser, so anything rendered on the server
// here would be sent to visitors who aren't logged in.
export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        const res = await fetch('/api/stats', { headers: { Authorization: `Bearer ${session?.access_token ?? ''}` } })
        const d = await res.json()
        if (!d.success) throw new Error(d.message || d.error)
        setStats(d.stats)
      } catch (err: unknown) {
        setFailed(true)
        toast.error((err as Error).message || 'Could not load dashboard')
      }
    }
    load()
  }, [])

  const cards = [
    { label:'Total Images',      value: stats?.images ?? '–',       icon:'🖼', href:'/admin/images',       color:'var(--a-gold-text)' },
    { label:'Testimonials',      value: stats?.testimonials ?? '–', icon:'💬', href:'/admin/testimonials', color:'var(--a-info)' },
    { label:'Total Inquiries',   value: stats?.inquiries ?? '–',    icon:'📩', href:'/admin/inquiries',    color:'var(--a-primary)' },
    { label:'New Inquiries',     value: stats?.newInquiries ?? '–', icon:'🔴', href:'/admin/inquiries',    color:'var(--a-red)' },
  ]

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="admin-hero">
        <div>
        <h1 className="text-[28px] font-semibold text-[var(--a-text)]">Dashboard</h1>
        <p className="text-[var(--a-muted)] text-[15px] mt-1">Welcome back to MaNaVi Capture Studios admin</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {cards.map(card => (
          <Link key={card.label} href={card.href}
            className="admin-stat p-5 sm:p-6 group" style={{ '--c': card.color } as React.CSSProperties}>
            <div className="admin-chip mb-4">{card.icon}</div>
            <div className="text-4xl font-bold mb-1" style={{ color: card.color }}>{card.value}</div>
            <div className="text-[14px] tracking-[0.5px] uppercase text-[var(--a-text-2)]">{card.label}</div>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid md:grid-cols-2 gap-6 mb-10">
        <div className="bg-[var(--a-surface)] border border-[var(--a-border)] rounded-lg p-6">
          <h2 className="text-[15px] font-medium text-[var(--a-text-2)] mb-4 uppercase tracking-[0.5px]">Quick Actions</h2>
          <div className="flex flex-col gap-2">
            {[
              { href:'/admin/images',       label:'Upload New Images',      icon:'⬆️' },
              { href:'/admin/testimonials', label:'Add Testimonial',        icon:'✏️' },
              { href:'/admin/inquiries',    label:'View New Inquiries',     icon:'📬' },
              { href:'/admin/settings',     label:'Update Site Settings',   icon:'⚙️' },
            ].map(a => (
              <Link key={a.href} href={a.href}
                className="flex items-center gap-3 px-4 py-3 rounded bg-[var(--a-soft)] hover:bg-[var(--a-tint)] text-[15px] text-[var(--a-text-2)] hover:text-[var(--a-text)] transition-all">
                <span>{a.icon}</span>{a.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Recent inquiries */}
        <div className="bg-[var(--a-surface)] border border-[var(--a-border)] rounded-lg p-6">
          <h2 className="text-[15px] font-medium text-[var(--a-text-2)] mb-4 uppercase tracking-[0.5px]">Recent Inquiries</h2>
          {!stats || stats.recent.length === 0
            ? <p className="text-[var(--a-muted)] text-[15px]">{failed ? 'Could not load inquiries' : stats ? 'No inquiries yet' : 'Loading...'}</p>
            : (
              <div className="flex flex-col gap-2">
                {stats.recent.map(inq => (
                  <Link key={inq.id} href={`/admin/inquiries`}
                    className="flex items-center justify-between py-2.5 border-b border-[var(--a-border)] last:border-0 hover:bg-[var(--a-soft)] px-2 -mx-2 rounded transition-colors">
                    <div>
                      <div className="text-[15px] text-[var(--a-text-2)]">{inq.name}</div>
                      <div className="text-[14px] text-[var(--a-muted)]">{inq.event_type} · {new Date(inq.created_at).toLocaleDateString()}</div>
                    </div>
                    <span className={`text-[13px] uppercase tracking-[0.5px] px-2 py-1 rounded ${
                      inq.status==='new' ? 'bg-[var(--a-red-soft)] text-[var(--a-red)]' : 'bg-[var(--a-soft)] text-[var(--a-muted)]'
                    }`}>{inq.status}</span>
                  </Link>
                ))}
              </div>
            )
          }
        </div>
      </div>
    </div>
  )
}
