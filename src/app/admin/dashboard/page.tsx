import { getSupabaseAdmin } from '@/lib/supabase'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

async function getStats() {
  const [images, testimonials, inquiries, newInquiries, recentInquiries] = await Promise.all([
    getSupabaseAdmin().from('images').select('id', { count:'exact', head:true }),
    getSupabaseAdmin().from('testimonials').select('id', { count:'exact', head:true }),
    getSupabaseAdmin().from('inquiries').select('id', { count:'exact', head:true }),
    getSupabaseAdmin().from('inquiries').select('id', { count:'exact', head:true }).eq('status','new'),
    getSupabaseAdmin().from('inquiries').select('*').order('created_at', { ascending:false }).limit(5),
  ])
  return {
    images:       images.count ?? 0,
    testimonials: testimonials.count ?? 0,
    inquiries:    inquiries.count ?? 0,
    newInquiries: newInquiries.count ?? 0,
    recent:       recentInquiries.data ?? [],
  }
}

export default async function DashboardPage() {
  const stats = await getStats()

  const cards = [
    { label:'Total Images',      value: stats.images,       icon:'🖼', href:'/admin/images',       color:'#F5A623' },
    { label:'Testimonials',      value: stats.testimonials, icon:'💬', href:'/admin/testimonials', color:'#1A5FA8' },
    { label:'Total Inquiries',   value: stats.inquiries,    icon:'📩', href:'/admin/inquiries',    color:'#8A9BAB' },
    { label:'New Inquiries',     value: stats.newInquiries, icon:'🔴', href:'/admin/inquiries',    color:'#e74c3c' },
  ]

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-white">Dashboard</h1>
        <p className="text-white/40 text-sm mt-1">Welcome back to MaNaVi Capture Studios admin</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {cards.map(card => (
          <Link key={card.label} href={card.href}
            className="bg-[#161616] border border-white/5 rounded-lg p-6 hover:border-white/10 transition-colors group">
            <div className="text-2xl mb-3">{card.icon}</div>
            <div className="text-3xl font-bold mb-1" style={{ color: card.color }}>{card.value}</div>
            <div className="text-[11px] tracking-[2px] uppercase text-white/35 group-hover:text-white/50 transition-colors">{card.label}</div>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid md:grid-cols-2 gap-6 mb-10">
        <div className="bg-[#161616] border border-white/5 rounded-lg p-6">
          <h2 className="text-sm font-medium text-white/70 mb-4 uppercase tracking-[2px]">Quick Actions</h2>
          <div className="flex flex-col gap-2">
            {[
              { href:'/admin/images',       label:'Upload New Images',      icon:'⬆️' },
              { href:'/admin/testimonials', label:'Add Testimonial',        icon:'✏️' },
              { href:'/admin/inquiries',    label:'View New Inquiries',     icon:'📬' },
              { href:'/admin/settings',     label:'Update Site Settings',   icon:'⚙️' },
            ].map(a => (
              <Link key={a.href} href={a.href}
                className="flex items-center gap-3 px-4 py-3 rounded bg-white/[0.03] hover:bg-white/[0.07] text-[13px] text-white/60 hover:text-white transition-all">
                <span>{a.icon}</span>{a.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Recent inquiries */}
        <div className="bg-[#161616] border border-white/5 rounded-lg p-6">
          <h2 className="text-sm font-medium text-white/70 mb-4 uppercase tracking-[2px]">Recent Inquiries</h2>
          {stats.recent.length === 0
            ? <p className="text-white/25 text-sm">No inquiries yet</p>
            : (
              <div className="flex flex-col gap-2">
                {stats.recent.map((inq: { id:string, name:string, email:string, event_type:string, status:string, created_at:string }) => (
                  <Link key={inq.id} href={`/admin/inquiries`}
                    className="flex items-center justify-between py-2.5 border-b border-white/5 last:border-0 hover:bg-white/[0.03] px-2 -mx-2 rounded transition-colors">
                    <div>
                      <div className="text-[13px] text-white/80">{inq.name}</div>
                      <div className="text-[11px] text-white/30">{inq.event_type} · {new Date(inq.created_at).toLocaleDateString()}</div>
                    </div>
                    <span className={`text-[10px] uppercase tracking-[2px] px-2 py-1 rounded ${
                      inq.status==='new' ? 'bg-red-500/20 text-red-400' : 'bg-white/5 text-white/30'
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
