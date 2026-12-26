// src/app/api/testimonials/route.ts
// ✅ GET is public for shown testimonials; hidden ones need an admin login
// ✅ POST is SECURED — only admin can add testimonials
import { NextRequest, NextResponse } from 'next/server'
import { supabase, getSupabaseAdmin } from '@/lib/supabase'
import { requireAdmin } from '@/lib/requireAdmin'

// GET — PUBLIC
export async function GET(req: NextRequest) {
  const admin = req.headers.get('authorization') ? await requireAdmin(req) : null
  const { data, error } = admin
    ? await getSupabaseAdmin().from('testimonials').select('*').order('sort_order')
    : await supabase.from('testimonials').select('*').eq('active', true).order('sort_order')
  if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 })
  return NextResponse.json({ success: true, testimonials: data ?? [] })
}

// POST — ADMIN ONLY
export async function POST(req: NextRequest) {
  const user = await requireAdmin(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const { data: maxRow } = await getSupabaseAdmin()
      .from('testimonials')
      .select('sort_order')
      .order('sort_order', { ascending: false })
      .limit(1)
      .single()
    const { data, error } = await getSupabaseAdmin()
      .from('testimonials')
      .insert({ ...body, sort_order: (maxRow?.sort_order ?? 0) + 1 })
      .select()
      .single()
    if (error) throw error
    return NextResponse.json({ success: true, testimonial: data })
  } catch (err: unknown) {
    return NextResponse.json({ success: false, message: (err as Error).message }, { status: 500 })
  }
}
