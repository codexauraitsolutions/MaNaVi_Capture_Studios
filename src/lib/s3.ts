// src/lib/s3.ts
// ─────────────────────────────────────────────────────────────
// AWS S3 storage for site images (server-only).
//
// Bucket layout — one folder per uploaded photo:
//   images/<section>/<yyyy>/<mm>/<uuid>/original.<ext>   ← untouched upload (archive)
//   images/<section>/<yyyy>/<mm>/<uuid>/large.<ext>      ← web-optimized, used on the site
//   images/<section>/<yyyy>/<mm>/<uuid>/thumb.webp       ← grid / admin thumbnail
// Video clips store video.<ext> + thumb.webp (a frame from the clip) instead.
//
// The folder prefix (images/.../<uuid>) is stored in images.public_id.
//
// NOTE: env names use S3_* (not AWS_*) because Vercel reserves AWS_* variables.
// ─────────────────────────────────────────────────────────────
import {
  S3Client,
  PutObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
  DeleteObjectsCommand,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { randomUUID } from 'crypto'

export const IMAGE_ROOT = 'images'

export const VARIANTS = {
  original: { maxBytes: 50 * 1024 * 1024, types: ['image/jpeg', 'image/png', 'image/webp'] },
  large:    { maxBytes: 10 * 1024 * 1024, types: ['image/jpeg', 'image/webp'] },
  thumb:    { maxBytes:  2 * 1024 * 1024, types: ['image/webp'] },
  video:    { maxBytes: 500 * 1024 * 1024, types: ['video/mp4', 'video/webm'] },
} as const

export type VariantName = keyof typeof VARIANTS

const EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'video/mp4': 'mp4', 'video/webm': 'webm' }

// Uploaded objects never change (new upload = new uuid), so cache them forever
export const OBJECT_CACHE_CONTROL = 'public, max-age=31536000, immutable'

let client: S3Client | null = null

function s3() {
  if (!client) {
    const { S3_REGION, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY } = process.env
    if (!S3_REGION || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY || !process.env.S3_BUCKET) {
      throw new Error('S3 is not configured — set S3_REGION, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY')
    }
    client = new S3Client({
      region: S3_REGION,
      credentials: { accessKeyId: S3_ACCESS_KEY_ID, secretAccessKey: S3_SECRET_ACCESS_KEY },
      // Newer SDKs add CRC32 checksum params to presigned URLs, which browser PUTs can't satisfy
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
    })
  }
  return client
}

const bucket = () => process.env.S3_BUCKET!

/** Public URL for an object key (S3_PUBLIC_URL can point at a CloudFront domain later) */
export function publicUrl(key: string) {
  const base = process.env.S3_PUBLIC_URL?.replace(/\/+$/, '')
    || `https://${bucket()}.s3.${process.env.S3_REGION}.amazonaws.com`
  return `${base}/${key}`
}

/** New folder prefix for one photo: images/<section>/<yyyy>/<mm>/<uuid> */
export function newImagePrefix(section: string) {
  const now = new Date()
  const yyyy = now.getUTCFullYear()
  const mm   = String(now.getUTCMonth() + 1).padStart(2, '0')
  return `${IMAGE_ROOT}/${section}/${yyyy}/${mm}/${randomUUID()}`
}

export function variantKey(prefix: string, variant: VariantName, contentType: string) {
  return `${prefix}/${variant}.${EXT[contentType]}`
}

/** Presigned PUT URL (valid 15 min). Browser must send the returned headers exactly. */
export async function presignPut(key: string, contentType: string) {
  const url = await getSignedUrl(
    s3(),
    new PutObjectCommand({
      Bucket:       bucket(),
      Key:          key,
      ContentType:  contentType,
      CacheControl: OBJECT_CACHE_CONTROL,
    }),
    { expiresIn: 15 * 60 }
  )
  return {
    url,
    key,
    headers: { 'Content-Type': contentType, 'Cache-Control': OBJECT_CACHE_CONTROL },
  }
}

/** Size + type of an uploaded object, or null if it doesn't exist */
export async function headObject(key: string) {
  try {
    const res = await s3().send(new HeadObjectCommand({ Bucket: bucket(), Key: key }))
    return { size: res.ContentLength ?? 0, contentType: res.ContentType ?? '' }
  } catch {
    return null
  }
}

/** Delete every object under a photo's folder prefix */
export async function deletePrefix(prefix: string) {
  if (!prefix.startsWith(`${IMAGE_ROOT}/`)) return // never touch anything outside images/
  const listed = await s3().send(new ListObjectsV2Command({ Bucket: bucket(), Prefix: `${prefix}/` }))
  const objects = (listed.Contents ?? []).map(o => ({ Key: o.Key! }))
  if (!objects.length) return
  await s3().send(new DeleteObjectsCommand({ Bucket: bucket(), Delete: { Objects: objects } }))
}
