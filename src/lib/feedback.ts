// src/lib/feedback.ts — client feedback: who can leave it and what is accepted
import type { Booking } from '@/types'

export interface FeedbackClient { id: string; name: string; event: string }

const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
export const monthYear = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { month: 'short', year: 'numeric', timeZone: 'UTC' })

/** Feedback opens once the event is over */
export const canReview = (b: Pick<Booking, 'status' | 'event_date'>, now = today()) =>
  b.status === 'completed' || (b.status !== 'cancelled' && b.event_date <= now)

export const toClient = (b: Pick<Booking, 'id' | 'couple_name' | 'event_type' | 'event_date'>): FeedbackClient =>
  ({ id: b.id, name: b.couple_name, event: `${b.event_type}, ${monthYear(b.event_date)}` })

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i
export const isId = (v: unknown): v is string => typeof v === 'string' && UUID.test(v)

export interface FeedbackInput { booking_id: string | null; name: string; rating: number; message: string }

export function parseFeedback(body: Record<string, unknown>): { value: FeedbackInput } | { error: string } {
  const booking_id = isId(body.booking_id) ? body.booking_id : null
  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 80) : ''
  if (!booking_id && !name) return { error: 'Please choose your name' }
  const rating = Number(body.rating)
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { error: 'Please choose a star rating' }
  const message = typeof body.message === 'string' ? body.message.trim().replace(/\n{3,}/g, '\n\n') : ''
  if (message.length < 10) return { error: 'Please write a few words about your experience' }
  if (message.length > 600) return { error: 'Please keep it under 600 characters' }
  if (/https?:|www\./i.test(message + name)) return { error: 'Please remove links from your message' }
  return { value: { booking_id, name, rating, message } }
}
