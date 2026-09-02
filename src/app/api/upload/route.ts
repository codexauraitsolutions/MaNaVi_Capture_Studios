// src/app/api/upload/route.ts
// ✅ SECURED — requires logged-in admin session
import { NextRequest, NextResponse } from 'next/server'
import { uploadToCloudinary } from '@/lib/cloudinary'
import { getSupabaseAdmin } from '@/lib/supabase'
import { requireAdmin } from '@/lib/requireAdmin'   // ← NEW

export const runtime = 'nodejs'
export const maxDuration = 60

export async function POST(req: NextRequest) {
  // ── Auth check ───────────────────────────────────────────
  const user = await requireAdmin(req)
  if (!user) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
  }
  // ─────────────────────────────────────────────────────────

  try {
    const formData   = await req.formData()
    const files      = formData.getAll('images') as File[]
    const section    = (formData.get('section')     as string) || 'portfolio'
    const coupleName = (formData.get('couple_name') as string) || ''
    const location   = (formData.get('location')    as string) || ''
    const eventDate  = (formData.get('event_date')  as string) || ''
    const caption    = (formData.get('caption')     as string) || ''
    const title      = (formData.get('title')       as string) || ''
    const tagsRaw    = (formData.get('tags')        as string) || ''
    const tags       = tagsRaw ? tagsRaw.split(',').map(t => t.trim()).filter(Boolean) : []

    if (!files.length) {
      return NextResponse.json({ success: false, message: 'No files provided' }, { status: 400 })
    }

    const { data: maxRow } = await getSupabaseAdmin()
      .from('images')
      .select('sort_order')
      .eq('section', section)
      .order('sort_order', { ascending: false })
      .limit(1)
      .single()
    let sortOrder = (maxRow?.sort_order ?? 0) + 1

    const uploaded = []

    for (const file of files) {
      if (!['image/jpeg','image/jpg','image/png','image/webp'].includes(file.type)) continue
      if (file.size > 15 * 1024 * 1024) continue

      const buffer   = Buffer.from(await file.arrayBuffer())
      const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}`

      const cloudResult = await uploadToCloudinary(buffer, 'idiots-photography/originals', filename)

      const { data, error } = await getSupabaseAdmin()
        .from('images')
        .insert({
          filename:      file.name,
          original_url:  cloudResult.original_url,
          thumbnail_url: cloudResult.thumbnail_url,
          public_id:     cloudResult.public_id,
          file_size:     cloudResult.file_size,
          width:         cloudResult.width,
          height:        cloudResult.height,
          format:        cloudResult.format,
          title:         title || coupleName,
          caption,
          couple_name:   coupleName,
          location,
          event_date:    eventDate,
          section,
          tags,
          sort_order:    sortOrder++,
          active:        true,
        })
        .select()
        .single()

      if (error) throw error
      uploaded.push(data)
    }

    return NextResponse.json({
      success: true,
      message: `${uploaded.length} image(s) uploaded successfully`,
      images: uploaded,
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Upload failed'
    console.error('Upload error:', err)
    return NextResponse.json({ success: false, message }, { status: 500 })
  }
}
