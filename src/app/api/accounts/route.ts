// src/app/api/accounts/route.ts
// ✅ SECURED — money in / money out, admin only
import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase'
import { requireAdmin } from '@/lib/requireAdmin'
import { parseTransaction, Transaction } from '@/lib/accounts'

export const dynamic = 'force-dynamic'

const PAGE = 1000 // Supabase returns at most 1000 rows per request

// The table hasn't been created yet (see supabase/setup.sql)
const isMissingTable = (code?: string) => code === 'PGRST205' || code === '42P01'

export async function GET(req: NextRequest) {
  const user = await requireAdmin(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const db = getSupabaseAdmin()
  const transactions: Transaction[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await db
      .from('account_transactions')
      .select('*')
      .order('txn_date', { ascending: false })
      .order('created_at', { ascending: false })
      .order('id')
      .range(from, from + PAGE - 1)
    if (error) {
      if (isMissingTable(error.code)) return NextResponse.json({ success: false, setup: true, message: 'Accounts table not created yet' })
      return NextResponse.json({ success: false, message: error.message }, { status: 500 })
    }
    transactions.push(...(data as Transaction[]))
    if (data.length < PAGE) break
  }

  const { data: bookings, error } = await db
    .from('bookings')
    .select('id,couple_name,event_type,event_date')
    .order('event_date', { ascending: false })
  if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 })

  return NextResponse.json({ success: true, transactions, bookings })
}

export async function POST(req: NextRequest) {
  const user = await requireAdmin(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const parsed = parseTransaction(await req.json().catch(() => ({})) ?? {})
  if ('error' in parsed) return NextResponse.json({ success: false, message: parsed.error }, { status: 400 })

  const { data, error } = await getSupabaseAdmin()
    .from('account_transactions')
    .insert({ ...parsed.value, created_by: user.email ?? '' })
    .select()
    .single()
  if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 })
  return NextResponse.json({ success: true, transaction: data })
}
