// scripts/migrate-cloudinary-to-s3.mjs
// ─────────────────────────────────────────────────────────────
// One-time copy of old Cloudinary images into the S3 bucket.
//
// For every row in `images` whose public_id is NOT an S3 folder (images/...):
//   1. download the Cloudinary original
//   2. create large (≤2560px) + thumb (≤900px WebP) — same as the admin uploader
//   3. upload to images/<section>/<yyyy>/<mm>/<uuid>/{original,large,thumb}
//   4. update the row to point at S3 (id, section, order, captions stay the same)
//
// Cloudinary files are NOT deleted — they stay as a backup.
//
// Usage:
//   node scripts/migrate-cloudinary-to-s3.mjs           ← preview only, changes nothing
//   node scripts/migrate-cloudinary-to-s3.mjs --apply   ← really migrate
// Safe to re-run: already-migrated rows are skipped.
// ─────────────────────────────────────────────────────────────
import fs from 'node:fs'
import { randomUUID } from 'node:crypto'
import sharp from 'sharp'
import { createClient } from '@supabase/supabase-js'
import { S3Client, PutObjectCommand, DeleteObjectsCommand } from '@aws-sdk/client-s3'

// ── env from .env.local ──
for (const line of fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '')
}
const env   = process.env
const APPLY = process.argv.includes('--apply')

const required = ['NEXT_PUBLIC_SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY',
  ...(APPLY ? ['S3_REGION', 'S3_BUCKET', 'S3_ACCESS_KEY_ID', 'S3_SECRET_ACCESS_KEY'] : [])]
const missing = required.filter(k => !env[k])
if (missing.length) {
  console.error(`Missing in .env.local: ${missing.join(', ')}`)
  process.exit(1)
}

const CACHE_CONTROL = 'public, max-age=31536000, immutable'
const EXT           = { jpeg: 'jpg', png: 'png', webp: 'webp' }
const MIME          = { jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }

const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })
const s3 = new S3Client({
  region: env.S3_REGION,
  credentials: { accessKeyId: env.S3_ACCESS_KEY_ID, secretAccessKey: env.S3_SECRET_ACCESS_KEY },
})
const publicUrl = key =>
  `${(env.S3_PUBLIC_URL || `https://${env.S3_BUCKET}.s3.${env.S3_REGION}.amazonaws.com`).replace(/\/+$/, '')}/${key}`

const put = (Key, Body, ContentType) =>
  s3.send(new PutObjectCommand({ Bucket: env.S3_BUCKET, Key, Body, ContentType, CacheControl: CACHE_CONTROL }))

// ── rows still on Cloudinary ──
const { data: rows, error } = await db.from('images').select('*').order('created_at')
if (error) { console.error('Supabase error:', error.message); process.exit(1) }

const todo = rows.filter(r => !String(r.public_id ?? '').startsWith('images/') && r.original_url)
console.log(`${rows.length} images total · ${todo.length} still on Cloudinary · mode: ${APPLY ? 'APPLY' : 'PREVIEW (add --apply to migrate)'}\n`)

let ok = 0, failed = 0

for (const [i, row] of todo.entries()) {
  const label = `[${i + 1}/${todo.length}] ${row.section} · ${row.filename || row.id}`
  if (!APPLY) { console.log(`${label}\n    ${row.original_url}`); continue }

  const keys = []
  try {
    const res = await fetch(row.original_url)
    if (!res.ok) throw new Error(`download failed (HTTP ${res.status})`)
    const original = Buffer.from(await res.arrayBuffer())

    const meta   = await sharp(original).metadata()
    const format = EXT[meta.format] ? meta.format : 'jpeg'
    const src    = sharp(original).rotate()            // apply EXIF orientation
    const { width, height } = await src.clone().toBuffer({ resolveWithObject: true }).then(r => r.info)

    const largeIsWebp = format === 'png'                // keep transparency
    const large = await src.clone()
      .resize({ width: 2560, height: 2560, fit: 'inside', withoutEnlargement: true })
      [largeIsWebp ? 'webp' : 'jpeg'](largeIsWebp ? { quality: 88 } : { quality: 88, mozjpeg: true })
      .toBuffer()
    const thumb = await src.clone()
      .resize({ width: 900, height: 900, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer()

    const created = new Date(row.created_at || Date.now())
    const section = String(row.section || 'portfolio').replace(/[^a-z0-9_-]/gi, '_')
    const prefix  = `images/${section}/${created.getUTCFullYear()}/${String(created.getUTCMonth() + 1).padStart(2, '0')}/${randomUUID()}`

    const originalKey = `${prefix}/original.${EXT[format]}`
    const largeKey    = `${prefix}/large.${largeIsWebp ? 'webp' : 'jpg'}`
    const thumbKey    = `${prefix}/thumb.webp`

    await put(originalKey, original, MIME[format]);                         keys.push(originalKey)
    await put(largeKey, large, largeIsWebp ? 'image/webp' : 'image/jpeg');  keys.push(largeKey)
    await put(thumbKey, thumb, 'image/webp');                               keys.push(thumbKey)

    const { error: updErr } = await db.from('images').update({
      original_url:  publicUrl(largeKey),
      thumbnail_url: publicUrl(thumbKey),
      public_id:     prefix,
      file_size:     original.length,
      width,
      height,
      format:        EXT[format],
    }).eq('id', row.id)
    if (updErr) throw new Error(`database update failed: ${updErr.message}`)

    ok++
    console.log(`✓ ${label}\n    → ${prefix}  (${(original.length / 1024 / 1024).toFixed(1)}MB, ${width}×${height})`)
  } catch (err) {
    failed++
    console.log(`✗ ${label}\n    ${err.message}`)
    if (keys.length) {
      await s3.send(new DeleteObjectsCommand({ Bucket: env.S3_BUCKET, Delete: { Objects: keys.map(Key => ({ Key })) } })).catch(() => {})
    }
  }
}

if (APPLY) {
  console.log(`\nDone · ${ok} migrated · ${failed} failed`)
  if (ok) console.log('The homepage refreshes within 60 seconds (or redeploy to see it immediately).')
}
