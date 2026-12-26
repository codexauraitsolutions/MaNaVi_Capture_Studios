// src/app/api/accounts/[id]/route.ts
// ✅ SECURED — admin only
import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase'
import { requireAdmin } from '@/lib/requireAdmin'
import { parseTransaction } from '@/lib/accounts'

type Context = { params: Promise<{ id: string }> }

export async function PUT(req: NextRequest, { params }: Context) {
  const user = await requireAdmin(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const parsed = parseTransaction(await req.json().catch(() => ({})) ?? {})
  if ('error' in parsed) return NextResponse.json({ success: false, message: parsed.error }, { status: 400 })

  const { data, error } = await getSupabaseAdmin()
    .from('account_transactions')
    .update({ ...parsed.value, updated_at: new Date().toISOString() })
    .eq('id', (await params).id)
    .select()
    .single()
  if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 })
  return NextResponse.json({ success: true, transaction: data })
}

export async function DELETE(req: NextRequest, { params }: Context) {
  const user = await requireAdmin(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { error } = await getSupabaseAdmin().from('account_transactions').delete().eq('id', (await params).id)
  if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
