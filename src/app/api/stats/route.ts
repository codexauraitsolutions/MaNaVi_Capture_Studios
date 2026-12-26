// src/app/api/stats/route.ts
// ✅ SECURED — dashboard counts and recent inquiries, admin only
import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase'
import { requireAdmin } from '@/lib/requireAdmin'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const user = await requireAdmin(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const db = getSupabaseAdmin()
  const [images, testimonials, inquiries, newInquiries, recent] = await Promise.all([
    db.from('images').select('id', { count:'exact', head:true }),
    db.from('testimonials').select('id', { count:'exact', head:true }),
    db.from('inquiries').select('id', { count:'exact', head:true }),
    db.from('inquiries').select('id', { count:'exact', head:true }).eq('status','new'),
    db.from('inquiries').select('id,name,event_type,status,created_at').order('created_at', { ascending:false }).limit(5),
  ])

  const failed = [images, testimonials, inquiries, newInquiries, recent].find(r => r.error)
  if (failed) return NextResponse.json({ success: false, message: failed.error?.message || 'Could not load stats' }, { status: 500 })

  return NextResponse.json({
    success: true,
    stats: {
      images:       images.count ?? 0,
      testimonials: testimonials.count ?? 0,
      inquiries:    inquiries.count ?? 0,
      newInquiries: newInquiries.count ?? 0,
      recent:       recent.data ?? [],
    },
  })
}
