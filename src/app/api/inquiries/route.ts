// src/app/api/inquiries/route.ts
// ✅ POST is public — anyone can submit the contact form
// ✅ GET is SECURED — only admin can read all inquiries
import { NextRequest, NextResponse } from 'next/server'
import { supabase, getSupabaseAdmin } from '@/lib/supabase'
import { requireAdmin } from '@/lib/requireAdmin'   // ← NEW

// POST /api/inquiries — PUBLIC (contact form on website)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, email, phone='', event_date='', event_type='Wedding', venue='', city='', budget='', message='' } = body

    if (!name?.trim() || !email?.trim()) {
      return NextResponse.json({ success: false, message: 'Name and email are required' }, { status: 400 })
    }

    const inquiry = {
      name: name.trim(), email: email.trim(), phone,
      event_date: event_date || null,
      event_date_display: event_date,
      event_type, venue, city, budget, message, source: 'website',
    }
    let { error } = await supabase.from('inquiries').insert(inquiry)

    // Until supabase/setup.sql has been run the database rejects newer event types
    // (code 23514). Never lose a lead over that: save it as 'Other' and keep the type in the message.
    if (error?.code === '23514') {
      ({ error } = await supabase.from('inquiries').insert({
        ...inquiry, event_type: 'Other', message: `[${event_type}] ${message}`.trim(),
      }))
    }

    if (error) throw error
    return NextResponse.json({ success: true, message: "Inquiry received! We'll be in touch within 24 hours." })
  } catch (err: unknown) {
    return NextResponse.json({ success: false, message: (err as Error).message }, { status: 500 })
  }
}

// GET /api/inquiries — ADMIN ONLY
export async function GET(req: NextRequest) {
  const user = await requireAdmin(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const status = new URL(req.url).searchParams.get('status')
  let query = getSupabaseAdmin()
    .from('inquiries')
    .select('*')
    .order('created_at', { ascending: false })
  if (status && status !== 'all') query = query.eq('status', status)

  const { data, error } = await query
  if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 })
  return NextResponse.json({ success: true, inquiries: data ?? [] })
}
