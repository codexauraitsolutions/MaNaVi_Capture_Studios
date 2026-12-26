// src/lib/requireAdmin.ts
// ─────────────────────────────────────────────────────────────
// Call this at the top of EVERY admin API route.
// It reads the Bearer token from the request header and
// verifies the Supabase session. Returns the user if valid,
// or null if not authenticated.
//
// Usage:
//   const user = await requireAdmin(request)
//   if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
// ─────────────────────────────────────────────────────────────

import { NextRequest } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function requireAdmin(req: NextRequest) {
  const authHeader = req.headers.get('authorization') || ''
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null

  if (!token) return null

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const { data, error } = await supabase.auth.getUser(token)
  if (error || !data.user) return null

  // Optional allowlist: when ADMIN_EMAILS is set, being logged in isn't enough
  const allowed = (process.env.ADMIN_EMAILS || '').split(',').map(e => e.trim().toLowerCase()).filter(Boolean)
  if (allowed.length && !allowed.includes((data.user.email || '').toLowerCase())) return null

  return data.user
}
