import { createClient } from '@supabase/supabase-js'
import { Booking } from '@/types'

const url  = process.env.NEXT_PUBLIC_SUPABASE_URL  || ''
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

export const supabase = createClient(url, anon)

export function getSupabaseAdmin() {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''
  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  })
}

export async function getSiteSettings(): Promise<Record<string, string>> {
  try {
    const { data } = await supabase.from('settings').select('key,value')
    return (data ?? []).reduce((acc, r) => ({ ...acc, [r.key]: r.value }), {})
  } catch { return {} }
}

export async function getImagesBySection(section: string, limit = 20) {
  try {
    const { data } = await supabase
      .from('images').select('*')
      .eq('section', section).eq('active', true)
      .order('sort_order').limit(limit)
    return data ?? []
  } catch { return [] }
}

export async function getActiveTestimonials() {
  try {
    const { data } = await supabase
      .from('testimonials').select('*')
      .eq('active', true).order('sort_order')
    return data ?? []
  } catch { return [] }
}

export async function getActivePackages() {
  try {
    const { data } = await supabase
      .from('packages').select('*')
      .eq('active', true).order('sort_order')
    return data ?? []
  } catch { return [] }
}

/** Only the fields the public site shows — keeps internal notes private */
export function toPublicBooking(b: Booking) {
  return {
    id:         b.id,
    couple_name: b.couple_name,
    event_type: b.event_type,
    event_date: b.event_date,
    venue:      b.venue || b.location || '',
    city:       b.city,
    status:     b.status,
  }
}

export type PublicBooking = ReturnType<typeof toPublicBooking>

export async function getUpcomingBookings(limit = 12): Promise<PublicBooking[]> {
  try {
    const today = new Date().toISOString().split('T')[0]
    const { data } = await supabase
      .from('bookings').select('*')
      .eq('show_public', true)
      .neq('status', 'cancelled')
      .gte('event_date', today)
      .order('event_date', { ascending: true })
      .limit(limit)
    return ((data ?? []) as Booking[]).map(toPublicBooking)
  } catch { return [] }
}
