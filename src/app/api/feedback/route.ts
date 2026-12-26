// src/app/api/feedback/route.ts
// PUBLIC — clients leave feedback from the shared /feedback link.
// Chosen from the Schedule list: shown on the website straight away, once per event.
// Name typed by hand: saved as Hidden until the admin shows it.
import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getSupabaseAdmin } from '@/lib/supabase'
import { canReview, monthYear, parseFeedback } from '@/lib/feedback'

const fail = (message: string, status = 400) => NextResponse.json({ success: false, message }, { status })

// Slows down repeated posting from one address
const recent = new Map<string, number[]>()
function tooMany(ip: string) {
  const hourAgo = Date.now() - 3_600_000
  if (recent.size > 5000) recent.clear()
  const times = (recent.get(ip) ?? []).filter(t => t > hourAgo)
  recent.set(ip, [...times, Date.now()])
  return times.length >= 8
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null) ?? {}
  if (body.website) return NextResponse.json({ success: true, live: false }) // hidden field that only bots fill in
  const parsed = parseFeedback(body)
  if ('error' in parsed) return fail(parsed.error)
  if (tooMany(req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown')) return fail('Too many tries. Please try again in an hour.', 429)

  const { booking_id, name, rating, message } = parsed.value
  const db = getSupabaseAdmin()
  let row: Record<string, unknown> = { couple_name: name, event_type: 'Other', active: false }
  if (booking_id) {
    const { data: b } = await db.from('bookings').select('*').eq('id', booking_id).maybeSingle()
    if (!b || !canReview(b)) return fail('We could not find your event. Please choose your name again.', 404)
    // Sharing the event's id allows only one feedback per event
    row = { id: b.id, couple_name: b.couple_name, event_type: b.event_type, location: b.city || b.location || '', event_date: monthYear(b.event_date), active: true }
  }

  const { data: last } = await db.from('testimonials').select('sort_order').order('sort_order', { ascending: false }).limit(1).maybeSingle()
  const { error } = await db.from('testimonials').insert({ ...row, rating, message, sort_order: (last?.sort_order ?? 0) + 1 })
  if (error?.code === '23505') return fail('Feedback for this event was already sent. Thank you!', 409)
  if (error) { console.error('feedback', error.message); return fail('Could not save your feedback. Please try again.', 500) }

  if (row.active) revalidatePath('/')
  return NextResponse.json({ success: true, live: row.active })
}
