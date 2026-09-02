// src/app/api/images/[id]/route.ts
// ✅ SECURED — PUT and DELETE require logged-in admin
import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase'
import { deleteFromCloudinary } from '@/lib/cloudinary'
import { requireAdmin } from '@/lib/requireAdmin'   // ← NEW

// PUT /api/images/[id]
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await requireAdmin(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const { data, error } = await getSupabaseAdmin()
      .from('images')
      .update({
        title:       body.title,
        caption:     body.caption,
        couple_name: body.couple_name,
        location:    body.location,
        event_date:  body.event_date,
        section:     body.section,
        active:      body.active,
        sort_order:  body.sort_order,
        tags:        body.tags ?? [],
      })
      .eq('id', params.id)
      .select()
      .single()

    if (error) throw error
    return NextResponse.json({ success: true, image: data })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Update failed'
    return NextResponse.json({ success: false, message }, { status: 500 })
  }
}

// DELETE /api/images/[id]
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await requireAdmin(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { data: image, error: fetchErr } = await getSupabaseAdmin()
      .from('images')
      .select('public_id')
      .eq('id', params.id)
      .single()

    if (fetchErr || !image) return NextResponse.json({ success: false, message: 'Image not found' }, { status: 404 })

    if (image.public_id) await deleteFromCloudinary(image.public_id)

    const { error } = await getSupabaseAdmin().from('images').delete().eq('id', params.id)
    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Delete failed'
    return NextResponse.json({ success: false, message }, { status: 500 })
  }
}
