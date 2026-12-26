// src/app/api/bookings/route.ts
// ✅ GET public=true is PUBLIC (website schedule page)
// ✅ GET without public=true is SECURED
// ✅ POST is SECURED — only admin can add bookings
import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin, toPublicBooking } from '@/lib/supabase'
import { requireAdmin } from '@/lib/requireAdmin'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const publicOnly = searchParams.get('public') === 'true'

  // Public mode: only show publicly flagged, non-cancelled bookings — no auth needed
  if (!publicOnly) {
    const user = await requireAdmin(request)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const db = getSupabaseAdmin()
  const today = new Date()
  today.setDate(1)
  const fromDate = today.toISOString().split('T')[0]

  let query = db
    .from('bookings')
    .select('*')
    .order('event_date', { ascending: true })

  if (publicOnly) {
    // The website lists this month onwards; the admin Schedule gets every event
    query = query.gte('event_date', fromDate).eq('show_public', true).neq('status', 'cancelled')
  }

  const { data, error } = await query
  if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  return NextResponse.json({ success: true, data: publicOnly ? (data ?? []).map(toPublicBooking) : data })
}

export async function POST(request: NextRequest) {
  const user = await requireAdmin(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { couple_name, event_type, event_date, location, city, notes, status, show_public } = body

  if (!couple_name || !event_date) {
    return NextResponse.json({ success: false, message: 'couple_name and event_date are required' }, { status: 400 })
  }

  const { data, error } = await getSupabaseAdmin()
    .from('bookings')
    .insert({
      couple_name, event_type: event_type || 'Wedding', event_date,
      location: location || '', city: city || '',
      notes: notes || '', status: status || 'confirmed',
      show_public: show_public ?? true,
    })
    .select()
    .single()

  if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 })
  return NextResponse.json({ success: true, data })
}
