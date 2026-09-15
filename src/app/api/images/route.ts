// src/app/api/images/route.ts
// ✅ GET is public (website uses it to display images)
// ✅ Any write operations are protected
import { NextRequest, NextResponse } from 'next/server'
import { supabase, getSupabaseAdmin } from '@/lib/supabase'

// Always query fresh — never serve a cached image list
export const dynamic = 'force-dynamic'

// GET /api/images — PUBLIC (website gallery reads this)
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const section = searchParams.get('section')
  const active  = searchParams.get('active')
  const limit   = parseInt(searchParams.get('limit') ?? '500')

  // Use admin client so RLS never hides images in the admin panel
  let query = getSupabaseAdmin()
    .from('images')
    .select('*')
    .order('sort_order')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (section) query = query.eq('section', section)
  if (active === 'true') query = query.eq('active', true)

  const { data, error } = await query
  if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 })

  return NextResponse.json({ success: true, images: data ?? [] })
}
