// src/app/api/upload/route.ts
// ✅ SECURED — requires logged-in admin session
// Vercel rejects request bodies over 4.5MB (413), so image files never pass through here.
// Flow (per photo):
//   1. POST { action: 'presign', section, variants }  → presigned S3 PUT URLs
//   2. Browser PUTs original / large / thumb directly to S3
//   3. POST { action: 'save', items, ... }            → verifies objects in S3, saves rows to Supabase
// Clips use the same flow with video + thumb. YouTube films skip S3: POST { action: 'link', url, ... }
import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getSupabaseAdmin } from '@/lib/supabase'
import { requireAdmin } from '@/lib/requireAdmin'
import { youTubeId } from '@/lib/media'
import {
  IMAGE_ROOT, VARIANTS, VariantName,
  newImagePrefix, variantKey, presignPut, headObject, deletePrefix, publicUrl,
} from '@/lib/s3'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const SECTIONS = ['hero', 'portfolio', 'gallery_strip', 'about_main', 'about_accent']

interface VariantRequest { name: VariantName; contentType: string; size: number }

interface SaveItem {
  prefix:      string
  filename:    string
  width:       number
  height:      number
  largeType?:   string   // photos
  originalType?:string   // photos
  videoType?:   string   // clips
}

interface UploadBody {
  action:       'presign' | 'save' | 'link'
  url?:         string
  section?:     string
  variants?:    VariantRequest[]
  items?:       SaveItem[]
  couple_name?: string
  location?:    string
  event_date?:  string
  caption?:     string
  title?:       string
  tags?:        string
}

const fail = (message: string, status = 400) =>
  NextResponse.json({ success: false, message }, { status })

export async function POST(req: NextRequest) {
  // ── Auth check ───────────────────────────────────────────
  const user = await requireAdmin(req)
  if (!user) return fail('Unauthorized', 401)
  // ─────────────────────────────────────────────────────────

  try {
    const body    = (await req.json()) as UploadBody
    const section = body.section || 'portfolio'
    if (!SECTIONS.includes(section)) return fail(`Unknown section "${section}"`)

    // ── Step 1: presigned URLs for one photo ──
    if (body.action === 'presign') {
      const variants = body.variants ?? []
      const names    = variants.map(v => v.name).sort().join(',')
      if (names !== 'large,original,thumb' && names !== 'thumb,video') return fail('Expected photo or video variants')
      if (names === 'thumb,video' && section !== 'portfolio') return fail('Videos can only be added to the portfolio section')

      for (const v of variants) {
        const rule = VARIANTS[v.name]
        if (!(rule.types as readonly string[]).includes(v.contentType)) return fail(`${v.name}: unsupported type ${v.contentType}`)
        if (v.size > rule.maxBytes) return fail(`${v.name}: file too large (max ${rule.maxBytes / 1024 / 1024}MB)`)
      }

      const prefix  = newImagePrefix(section)
      const uploads: Record<string, Awaited<ReturnType<typeof presignPut>>> = {}
      for (const v of variants) {
        uploads[v.name] = await presignPut(variantKey(prefix, v.name, v.contentType), v.contentType)
      }
      return NextResponse.json({ success: true, prefix, uploads })
    }

    // ── Step 3: verify uploads and save rows ──
    if (body.action !== 'save' && body.action !== 'link') return fail('Unknown action')

    const ytId = body.action === 'link' ? youTubeId(body.url || '') : null
    if (body.action === 'link' && !ytId) return fail('That is not a valid YouTube video link')
    if (body.action === 'link' && section !== 'portfolio') return fail('Videos can only be added to the portfolio section')

    const items = body.action === 'save' ? body.items ?? [] : []
    if (!ytId && !items.length) return fail('No files provided')

    const coupleName = body.couple_name || ''
    const tags       = body.tags ? body.tags.split(',').map(t => t.trim()).filter(Boolean) : []

    // New uploads go to the FRONT of the section (homepage shows only the first few)
    const { data: minRow } = await getSupabaseAdmin()
      .from('images')
      .select('sort_order')
      .eq('section', section)
      .order('sort_order', { ascending: true })
      .limit(1)
      .maybeSingle()
    let sortOrder = (minRow?.sort_order ?? 1) - (ytId ? 1 : items.length)

    const details = {
      title:       body.title || coupleName,
      caption:     body.caption    || '',
      couple_name: coupleName,
      location:    body.location   || '',
      event_date:  body.event_date || '',
      section,
      tags,
      active:      true,
    }

    if (ytId) {
      const { data, error } = await getSupabaseAdmin()
        .from('images')
        .insert({
          ...details,
          filename:      `youtube-${ytId}`,
          original_url:  `https://www.youtube.com/watch?v=${ytId}`,
          thumbnail_url: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
          format:        'youtube',
          sort_order:    sortOrder,
        })
        .select()
        .single()
      if (error) throw error
      revalidatePath('/')
      return NextResponse.json({ success: true, message: 'YouTube video added', images: [data], failed: [] })
    }

    const uploaded = []
    const failed: string[] = []

    for (const item of items) {
      if (typeof item.prefix !== 'string' || !item.prefix.startsWith(`${IMAGE_ROOT}/${section}/`)) {
        failed.push(`${item.filename}: invalid upload reference`)
        continue
      }

      // Photos: original + large + thumb. Clips: video + thumb.
      const files: { name: VariantName; type: string }[] = item.videoType
        ? [{ name: 'video', type: item.videoType }, { name: 'thumb', type: 'image/webp' }]
        : [{ name: 'original', type: item.originalType ?? '' }, { name: 'large', type: item.largeType ?? '' }, { name: 'thumb', type: 'image/webp' }]
      if (files.some(f => !(VARIANTS[f.name].types as readonly string[]).includes(f.type))) {
        failed.push(`${item.filename}: unsupported file type`)
        continue
      }
      const keyOf    = (name: VariantName) => variantKey(item.prefix, name, files.find(f => f.name === name)!.type)
      const mainKey  = keyOf(item.videoType ? 'video' : 'original')
      const siteKey  = keyOf(item.videoType ? 'video' : 'large')      // what visitors see
      const thumbKey = keyOf('thumb')

      // Confirm every file really landed in S3 within size limits
      const heads = await Promise.all(files.map(f => headObject(keyOf(f.name))))
      if (heads.some((h, i) => !h || h.size > VARIANTS[files[i].name].maxBytes)) {
        await deletePrefix(item.prefix)
        failed.push(`${item.filename}: upload to storage incomplete`)
        continue
      }

      const { data, error } = await getSupabaseAdmin()
        .from('images')
        .insert({
          ...details,
          filename:      item.filename,
          original_url:  publicUrl(siteKey),    // web-optimized photo, or the clip itself
          thumbnail_url: publicUrl(thumbKey),
          public_id:     item.prefix,           // S3 folder — used for deletion
          file_size:     heads[0]!.size,
          width:         Math.round(item.width)  || null,
          height:        Math.round(item.height) || null,
          format:        mainKey.split('.').pop(),
          sort_order:    sortOrder++,
        })
        .select()
        .single()

      if (error) {
        await deletePrefix(item.prefix)
        failed.push(`${item.filename}: ${error.message}`)
        continue
      }
      uploaded.push(data)
    }

    if (uploaded.length) revalidatePath('/')

    if (!uploaded.length) {
      return NextResponse.json({ success: false, message: failed.join(' · ') || 'Nothing was saved', failed }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: `${uploaded.length} file(s) uploaded successfully` + (failed.length ? ` · ${failed.length} failed` : ''),
      images:  uploaded,
      failed,
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Upload failed'
    console.error('Upload error:', err)
    return fail(message, 500)
  }
}
