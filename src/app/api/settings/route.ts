// src/app/api/settings/route.ts
// ✅ GET is public — website reads settings for display
// ✅ PUT is SECURED — only admin can change settings
import { NextRequest, NextResponse } from 'next/server'
import { supabase, getSupabaseAdmin } from '@/lib/supabase'
import { requireAdmin } from '@/lib/requireAdmin'

// Never prerender — a static build makes Vercel reject PUT with 405
export const dynamic = 'force-dynamic'

// GET — PUBLIC (website needs site settings)
export async function GET() {
  const { data, error } = await supabase.from('settings').select('key,value')
  if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 })
  const settings = (data ?? []).reduce((acc, r) => ({ ...acc, [r.key]: r.value }), {})
  return NextResponse.json({ success: true, settings })
}

// PUT — ADMIN ONLY
export async function PUT(req: NextRequest) {
  const user = await requireAdmin(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body: Record<string, string> = await req.json()
    for (const [key, value] of Object.entries(body)) {
      await getSupabaseAdmin().from('settings').update({ value }).eq('key', key)
    }
    return NextResponse.json({ success: true })
  } catch (err: unknown) {
    return NextResponse.json({ success: false, message: (err as Error).message }, { status: 500 })
  }
}
