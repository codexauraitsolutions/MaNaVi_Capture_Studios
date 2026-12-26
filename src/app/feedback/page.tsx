import type { Metadata } from 'next'
import Link from 'next/link'
import { getSupabaseAdmin } from '@/lib/supabase'
import { canReview, isId, toClient } from '@/lib/feedback'
import type { Booking } from '@/types'
import FeedbackForm from './FeedbackForm'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Share Your Feedback | MaNaVi Capture Studios',
  description: 'Tell us about your experience with MaNaVi Capture Studios.',
  robots: { index: false, follow: false },
}

export default async function FeedbackPage({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const { e } = await searchParams
  const db = getSupabaseAdmin()
  const [{ data: bookings }, { data: sent }] = await Promise.all([
    db.from('bookings').select('*').order('event_date', { ascending: false }),
    db.from('testimonials').select('id'),
  ])
  const done = new Set((sent ?? []).map(t => t.id))
  const past = ((bookings ?? []) as Booking[]).filter(b => canReview(b))
  // A personal link (?e=...) works for hidden events too; the shared list shows only Public ones
  const own = isId(e) ? past.find(b => b.id === e) : undefined
  const list = own ? [own] : past.filter(b => b.show_public && !done.has(b.id))

  return (
    <main className="px-page" style={{ minHeight: '100svh', background: '#0A0A0A', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 'clamp(32px,7vw,64px)', paddingBottom: 64 }}>
      <Link href="/" aria-label="MaNaVi Capture Studios home"><img src="/logoo.png" alt="MaNaVi Capture Studios" style={{ width: 'clamp(170px,40vw,230px)', height: 'auto' }} /></Link>
      <FeedbackForm clients={list.map(toClient)} ownId={own?.id} alreadySent={!!own && done.has(own.id)} />
    </main>
  )
}
