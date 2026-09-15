// src/app/api/upload/route.ts
// ✅ SECURED — requires logged-in admin session
// Vercel rejects request bodies over 4.5MB (413), so image files never pass through here.
// Flow (per photo):
//   1. POST { action: 'presign', section, variants }  → presigned S3 PUT URLs
//   2. Browser PUTs original / large / thumb directly to S3
//   3. POST { action: 'save', items, ... }            → verifies objects in S3, saves rows to Supabase
import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getSupabaseAdmin } from '@/lib/supabase'
import { requireAdmin } from '@/lib/requireAdmin'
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
  largeType:   string
  originalType:string
}

interface UploadBody {
  action:       'presign' | 'save'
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
      if (names !== 'large,original,thumb') return fail('Expected original, large and thumb variants')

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
    if (body.action !== 'save') return fail('Unknown action')

    const items = body.items ?? []
    if (!items.length) return fail('No files provided')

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
    let sortOrder = (minRow?.sort_order ?? 1) - items.length

    const uploaded = []
    const failed: string[] = []

    for (const item of items) {
      if (typeof item.prefix !== 'string' || !item.prefix.startsWith(`${IMAGE_ROOT}/${section}/`)) {
        failed.push(`${item.filename}: invalid upload reference`)
        continue
      }

      const originalKey = variantKey(item.prefix, 'original', item.originalType)
      const largeKey    = variantKey(item.prefix, 'large', item.largeType)
      const thumbKey    = variantKey(item.prefix, 'thumb', 'image/webp')

      // Confirm all three files really landed in S3 within size limits
      const [original, large, thumb] = await Promise.all([headObject(originalKey), headObject(largeKey), headObject(thumbKey)])
      if (!original || !large || !thumb
        || original.size > VARIANTS.original.maxBytes
        || large.size    > VARIANTS.large.maxBytes
        || thumb.size    > VARIANTS.thumb.maxBytes) {
        await deletePrefix(item.prefix)
        failed.push(`${item.filename}: upload to storage incomplete`)
        continue
      }

      const { data, error } = await getSupabaseAdmin()
        .from('images')
        .insert({
          filename:      item.filename,
          original_url:  publicUrl(largeKey),   // web-optimized version shown on the site
          thumbnail_url: publicUrl(thumbKey),
          public_id:     item.prefix,           // S3 folder — used for deletion
          file_size:     original.size,
          width:         Math.round(item.width)  || null,
          height:        Math.round(item.height) || null,
          format:        originalKey.split('.').pop(),
          title:         body.title || coupleName,
          caption:       body.caption    || '',
          couple_name:   coupleName,
          location:      body.location   || '',
          event_date:    body.event_date || '',
          section,
          tags,
          sort_order:    sortOrder++,
          active:        true,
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
      message: `${uploaded.length} image(s) uploaded successfully` + (failed.length ? ` · ${failed.length} failed` : ''),
      images:  uploaded,
      failed,
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Upload failed'
    console.error('Upload error:', err)
    return fail(message, 500)
  }
}
