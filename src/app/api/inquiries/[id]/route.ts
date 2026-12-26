// src/app/api/inquiries/[id]/route.ts
// ✅ SECURED — all methods require admin
import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase'
import { requireAdmin } from '@/lib/requireAdmin'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireAdmin(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data, error } = await getSupabaseAdmin().from('inquiries').select('*').eq('id', (await params).id).single()
  if (error) return NextResponse.json({ success: false, message: error.message }, { status: 404 })
  // Mark as read
  await getSupabaseAdmin().from('inquiries').update({ status: 'read' }).eq('id', (await params).id).eq('status', 'new')
  return NextResponse.json({ success: true, inquiry: data })
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireAdmin(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const updates: Record<string, unknown> = {}
    if (body.status)       updates.status = body.status
    if (body.admin_notes !== undefined) updates.admin_notes = body.admin_notes
    if (body.status === 'replied') updates.replied_at = new Date().toISOString()
    const { data, error } = await getSupabaseAdmin().from('inquiries').update(updates).eq('id', (await params).id).select().single()
    if (error) throw error
    return NextResponse.json({ success: true, inquiry: data })
  } catch (err: unknown) {
    return NextResponse.json({ success: false, message: (err as Error).message }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireAdmin(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { error } = await getSupabaseAdmin().from('inquiries').delete().eq('id', (await params).id)
  if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
