'use client'
import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabase'

async function authHeaders() {
  const { data: { session } } = await supabase.auth.getSession()
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${session?.access_token ?? ''}`,
  }
}

async function authToken() {
  const { data: { session } } = await supabase.auth.getSession()
  return session?.access_token ?? ''
}

const MAX_ORIGINAL_BYTES = 50 * 1024 * 1024
const LARGE_MAX_EDGE     = 2560   // web-optimized version shown on the site
const LARGE_MAX_BYTES    = 9.5 * 1024 * 1024
const THUMB_MAX_EDGE     = 900    // grid + admin thumbnails

interface Variant { name: 'original' | 'large' | 'thumb'; blob: Blob; contentType: string }

/** Resize a decoded image to fit within maxEdge and encode it */
async function encode(bitmap: ImageBitmap, maxEdge: number, type: string, quality: number) {
  const scale  = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width  = Math.round(bitmap.width  * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')!
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise<Blob | null>(res => canvas.toBlob(res, type, quality))
  if (!blob) throw new Error('Could not process image')
  return blob
}

/**
 * Builds the three files stored in S3 for each photo:
 * original (untouched), large (≤2560px, used on the site) and thumb (≤900px WebP).
 */
async function prepareVariants(file: File) {
  const bitmap = await createImageBitmap(file)
  try {
    // PNG may have transparency → WebP keeps it; photos → JPEG
    const largeType = file.type === 'image/png' ? 'image/webp' : 'image/jpeg'
    let quality = 0.9
    let large   = await encode(bitmap, LARGE_MAX_EDGE, largeType, quality)
    while (large.size > LARGE_MAX_BYTES && quality > 0.6) {
      quality -= 0.1
      large = await encode(bitmap, LARGE_MAX_EDGE, largeType, quality)
    }
    const thumb = await encode(bitmap, THUMB_MAX_EDGE, 'image/webp', 0.82)

    const variants: Variant[] = [
      { name: 'original', blob: file,  contentType: file.type === 'image/jpg' ? 'image/jpeg' : file.type },
      { name: 'large',    blob: large, contentType: largeType },
      { name: 'thumb',    blob: thumb, contentType: 'image/webp' },
    ]
    return { variants, width: bitmap.width, height: bitmap.height }
  } finally {
    bitmap.close()
  }
}

const SECTIONS = ['hero','portfolio','gallery_strip','about_main','about_accent'] as const

const SECTION_GUIDE: Record<string, { ratio: string; orientation: string; tip: string; icon: string; recommended: string }> = {
  hero: {
    icon: '🌅',
    ratio: '16:9',
    orientation: 'Landscape',
    recommended: '1920 × 1080px',
    tip: 'Full-screen background. Keep subject centered — edges crop on mobile.',
  },
  portfolio: {
    icon: '🖼️',
    ratio: '3:2',
    orientation: 'Landscape',
    recommended: '1200 × 800px',
    tip: 'Main showcase grid. Standard photography ratio. Upload your best shots.',
  },
  gallery_strip: {
    icon: '🎞️',
    ratio: '4:3',
    orientation: 'Landscape',
    recommended: '800 × 600px',
    tip: 'Horizontal scrolling strip. Keep all 5 images the same orientation.',
  },
  about_main: {
    icon: '👤',
    ratio: '4:5',
    orientation: 'Portrait',
    recommended: '800 × 1000px',
    tip: 'Large portrait beside the About text. Works best with a vertical shot.',
  },
  about_accent: {
    icon: '✨',
    ratio: '3:4',
    orientation: 'Portrait',
    recommended: '600 × 800px',
    tip: 'Small accent image overlapping the main About photo.',
  },
}

interface SiteImage {
  id: string; thumbnail_url: string; original_url: string
  title: string; caption: string; couple_name: string; location: string
  event_date: string; tags: string[]; sort_order: number
  section: string; active: boolean; created_at: string; file_size: number
}

interface EditForm { caption: string; couple_name: string; location: string; tag: string; section: string }

const fieldStyle: React.CSSProperties = {
  width: '100%', background: '#1C1C1C', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 6,
  padding: '10px 12px', fontSize: 13, color: 'rgba(255,255,255,0.85)', outline: 'none',
}
const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)', marginBottom: 6,
}

export default function ImagesPage() {
  const [images, setImages]             = useState<SiteImage[]>([])
  const [section, setSection]           = useState('all')
  const [loading, setLoading]           = useState(true)
  const [uploading, setUploading]       = useState(false)
  const [uploadSection, setUploadSection] = useState<typeof SECTIONS[number]>('portfolio')
  const [coupleName, setCoupleName]     = useState('')
  const [location, setLocation]         = useState('')
  const [caption, setCaption]           = useState('')
  const [editing, setEditing]           = useState<SiteImage | null>(null)
  const [editForm, setEditForm]         = useState<EditForm>({ caption: '', couple_name: '', location: '', tag: '', section: 'portfolio' })
  const [savingEdit, setSavingEdit]     = useState(false)
  const [dragOver, setDragOver]         = useState(false)
  const [showGuide, setShowGuide]       = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const fetchImages = async () => {
    setLoading(true)
    const url = section === 'all' ? '/api/images' : `/api/images?section=${section}`
    const res  = await fetch(url, { cache: 'no-store' })
    const data = await res.json()
    setImages(data.images || [])
    setLoading(false)
  }

  useEffect(() => { fetchImages() }, [section])

  const handleUpload = async (files: FileList | null) => {
    if (!files?.length) return
    setUploading(true)
    const valid = Array.from(files).filter(f =>
      ['image/jpeg','image/jpg','image/png','image/webp'].includes(f.type) && f.size <= MAX_ORIGINAL_BYTES
    )
    if (valid.length < files.length) toast.error(`${files.length - valid.length} file(s) skipped (JPEG/PNG/WebP, max 50MB)`)
    if (!valid.length) { setUploading(false); return }

    const t = toast.loading(`Preparing ${valid.length} image(s)...`)
    const items: { prefix: string; filename: string; width: number; height: number; largeType: string; originalType: string }[] = []
    const errors: string[] = []

    try {
      // Files go straight from the browser to S3 via presigned URLs
      // (Vercel rejects request bodies over 4.5MB, so files can't pass through our API)
      for (let i = 0; i < valid.length; i++) {
        const file = valid[i]
        try {
          toast.loading(`Optimizing ${i + 1} of ${valid.length}...`, { id: t })
          const { variants, width, height } = await prepareVariants(file)

          const presignRes = await fetch('/api/upload', {
            method: 'POST',
            headers: await authHeaders(),
            body: JSON.stringify({
              action:   'presign',
              section:  uploadSection,
              variants: variants.map(v => ({ name: v.name, contentType: v.contentType, size: v.blob.size })),
            }),
          })
          const presign = await presignRes.json()
          if (!presign.success) throw new Error(presign.message || 'Could not start upload')

          toast.loading(`Uploading ${i + 1} of ${valid.length}...`, { id: t })
          await Promise.all(variants.map(async v => {
            const target = presign.uploads[v.name]
            const put = await fetch(target.url, { method: 'PUT', headers: target.headers, body: v.blob })
              .catch(() => { throw new Error('storage blocked the upload — check the S3 bucket CORS settings') })
            if (!put.ok) throw new Error(`storage rejected ${v.name} (HTTP ${put.status})`)
          }))

          items.push({
            prefix:       presign.prefix,
            filename:     file.name,
            width, height,
            largeType:    variants[1].contentType,
            originalType: variants[0].contentType,
          })
        } catch (err) {
          errors.push(`${file.name}: ${err instanceof Error ? err.message : 'failed'}`)
        }
      }

      if (!items.length) throw new Error(errors.join(' · ') || 'Upload failed')

      // Save rows in Supabase (server verifies every file exists in S3)
      toast.loading('Saving...', { id: t })
      const res  = await fetch('/api/upload', {
        method: 'POST',
        headers: await authHeaders(),
        body: JSON.stringify({
          action:      'save',
          section:     uploadSection,
          items,
          couple_name: coupleName,
          caption,
          location,
        }),
      })
      const data = await res.json()
      const allErrors = [...errors, ...(data.failed ?? [])]
      if (data.success) {
        toast.success(data.message, { id: t })
        if (allErrors.length) toast.error(allErrors.join('\n'), { duration: 8000 })
        // Make sure the new photos are visible in the current filter
        if (section !== 'all' && section !== uploadSection) setSection(uploadSection)
        else fetchImages()
      } else {
        toast.error(data.message, { id: t })
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed', { id: t })
    }
    setUploading(false)
  }

  const toggleActive = async (img: SiteImage) => {
    const res = await fetch(`/api/images/${img.id}`, {
      method: 'PUT', headers: await authHeaders(),
      body: JSON.stringify({ ...img, active: !img.active }),
    })
    if (res.ok) { toast.success(img.active ? 'Image hidden' : 'Image shown'); fetchImages() }
  }

  const openEdit = (img: SiteImage) => {
    setEditing(img)
    setEditForm({
      caption:     img.caption     || '',
      couple_name: img.couple_name || '',
      location:    img.location    || '',
      tag:         img.tags?.[0]   || '',
      section:     img.section,
    })
  }

  const saveEdit = async () => {
    if (!editing) return
    setSavingEdit(true)
    const tags = [editForm.tag.trim(), ...(editing.tags ?? []).slice(1)].filter(Boolean)
    const res = await fetch(`/api/images/${editing.id}`, {
      method: 'PUT', headers: await authHeaders(),
      body: JSON.stringify({
        ...editing,
        caption:     editForm.caption.trim(),
        couple_name: editForm.couple_name.trim(),
        title:       editForm.couple_name.trim() || editing.title,
        location:    editForm.location.trim(),
        section:     editForm.section,
        tags,
      }),
    })
    const data = await res.json().catch(() => ({}))
    setSavingEdit(false)
    if (res.ok && data.success !== false) { toast.success('Image details saved'); setEditing(null); fetchImages() }
    else toast.error(data.message || 'Save failed')
  }

  const deleteImage = async (id: string) => {
    if (!confirm('Delete this image? This cannot be undone.')) return
    const res = await fetch(`/api/images/${id}`, { method: 'DELETE', headers: await authHeaders() })
    if (res.ok) { toast.success('Image deleted'); fetchImages() }
    else toast.error('Delete failed')
  }

  const guide = SECTION_GUIDE[uploadSection]

  return (
    <div style={{ padding: 'clamp(16px, 4vw, 32px)', cursor: 'default' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 500, color: '#FAF8F4', marginBottom: 4 }}>Images</h1>
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.35)' }}>{images.length} images uploaded</p>
        </div>
        {/* Size guide toggle */}
        <button
          onClick={() => setShowGuide(v => !v)}
          style={{ display: 'flex', alignItems: 'center', gap: 8, background: showGuide ? 'rgba(245,166,35,0.12)' : 'rgba(255,255,255,0.04)', border: `1px solid ${showGuide ? 'rgba(245,166,35,0.4)' : 'rgba(255,255,255,0.1)'}`, borderRadius: 8, padding: '8px 16px', color: showGuide ? '#F5A623' : 'rgba(255,255,255,0.45)', fontSize: 12, letterSpacing: 1, cursor: 'pointer', transition: 'all 0.2s' }}
        >
          <span>📐</span> Size Guide
        </button>
      </div>

      {/* ── SIZE GUIDE PANEL ── */}
      {showGuide && (
        <div style={{ marginBottom: 24, background: 'rgba(245,166,35,0.04)', border: '1px solid rgba(245,166,35,0.15)', borderRadius: 12, padding: '20px 24px', animation: 'fadeIn 0.2s ease' }}>
          <div style={{ fontSize: 11, letterSpacing: 3, textTransform: 'uppercase', color: '#F5A623', marginBottom: 16 }}>
            📐 Recommended Image Sizes Per Section
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(200px, 100%), 1fr))', gap: 12 }}>
            {Object.entries(SECTION_GUIDE).map(([key, g]) => (
              <div
                key={key}
                onClick={() => setUploadSection(key as typeof SECTIONS[number])}
                style={{
                  background: uploadSection === key ? 'rgba(245,166,35,0.08)' : 'rgba(255,255,255,0.02)',
                  border: `1px solid ${uploadSection === key ? 'rgba(245,166,35,0.3)' : 'rgba(255,255,255,0.06)'}`,
                  borderRadius: 10, padding: '14px 16px', cursor: 'pointer', transition: 'all 0.15s',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <span style={{ fontSize: 18 }}>{g.icon}</span>
                  <span style={{ fontSize: 12, fontWeight: 500, color: uploadSection === key ? '#F5A623' : '#FAF8F4', textTransform: 'capitalize', letterSpacing: 0.5 }}>
                    {key.replace('_', ' ')}
                  </span>
                </div>
                {/* Aspect ratio visual */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <div style={{
                    background: 'rgba(245,166,35,0.15)',
                    border: '1px solid rgba(245,166,35,0.3)',
                    borderRadius: 3,
                    width:  g.orientation === 'Landscape' ? 36 : 24,
                    height: g.orientation === 'Landscape' ? 24 : 36,
                    flexShrink: 0,
                  }}/>
                  <div>
                    <div style={{ fontSize: 12, color: '#F5A623', fontWeight: 500 }}>{g.ratio}</div>
                    <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', letterSpacing: 1 }}>{g.orientation}</div>
                  </div>
                </div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', marginBottom: 4, fontFamily: 'monospace' }}>
                  {g.recommended}
                </div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.28)', lineHeight: 1.4 }}>
                  {g.tip}
                </div>
              </div>
            ))}
          </div>
          {/* General tips */}
          <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexWrap: 'wrap', gap: '6px 28px' }}>
            {[
              '✅ Any size works — a web-optimized copy and thumbnail are created automatically',
              '✅ JPG for photos, PNG only if transparency needed',
              '✅ Files over 10MB are auto-optimized before upload',
              '✅ Orientation matters more than exact pixel size',
            ].map(t => (
              <span key={t} style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)' }}>{t}</span>
            ))}
          </div>
        </div>
      )}

      {/* Upload zone */}
      <div
        style={{ border: `2px dashed ${dragOver ? '#F5A623' : 'rgba(255,255,255,0.1)'}`, background: dragOver ? 'rgba(245,166,35,0.04)' : '#161616', borderRadius: 12, padding: '36px 24px', marginBottom: 24, textAlign: 'center', transition: 'all 0.2s' }}
        onDragOver={e => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={e => { e.preventDefault(); setDragOver(false); handleUpload(e.dataTransfer.files) }}
      >
        <div style={{ fontSize: 36, marginBottom: 10 }}>☁️</div>
        <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.55)', marginBottom: 4 }}>Drag & drop images here</p>
        <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.22)', marginBottom: 20 }}>JPEG, PNG, WebP · Large files auto-optimized</p>

        {/* Upload options */}
        <div className="admin-toolbar" style={{ justifyContent: 'center', marginBottom: 20 }}>
          <div style={{ position: 'relative' }}>
            <select
              value={uploadSection}
              onChange={e => setUploadSection(e.target.value as typeof SECTIONS[number])}
              style={{ background: '#1C1C1C', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 6, padding: '9px 32px 9px 12px', fontSize: 13, color: 'rgba(255,255,255,0.7)', outline: 'none', cursor: 'pointer', appearance: 'none' }}
            >
              {SECTIONS.map(s => (
                <option key={s} value={s} style={{ background: '#1C1C1C' }}>
                  {SECTION_GUIDE[s].icon} {s.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
            <span style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)', pointerEvents: 'none', fontSize: 10 }}>▼</span>
          </div>
          <input
            value={coupleName} onChange={e => setCoupleName(e.target.value)}
            placeholder="Couple name (optional)"
            style={{ background: '#1C1C1C', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 6, padding: '9px 12px', fontSize: 13, color: 'rgba(255,255,255,0.7)', outline: 'none', width: 180, maxWidth: '100%' }}
          />
          <input
            value={caption} onChange={e => setCaption(e.target.value)}
            placeholder="Label shown on photo (optional)"
            style={{ background: '#1C1C1C', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 6, padding: '9px 12px', fontSize: 13, color: 'rgba(255,255,255,0.7)', outline: 'none', width: 220, maxWidth: '100%' }}
          />
          <input
            value={location} onChange={e => setLocation(e.target.value)}
            placeholder="Location (optional)"
            style={{ background: '#1C1C1C', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 6, padding: '9px 12px', fontSize: 13, color: 'rgba(255,255,255,0.7)', outline: 'none', width: 150, maxWidth: '100%' }}
          />
        </div>

        {/* Inline size hint for selected section */}
        {guide && (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(245,166,35,0.08)', border: '1px solid rgba(245,166,35,0.2)', borderRadius: 6, padding: '6px 14px', marginBottom: 18 }}>
            <span style={{ fontSize: 14 }}>{guide.icon}</span>
            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.45)' }}>
              <span style={{ color: '#F5A623', fontWeight: 500 }}>{guide.ratio} {guide.orientation}</span>
              {' · '}{guide.recommended}
              {' · '}{guide.tip}
            </span>
          </div>
        )}

        <div style={{ display: 'block' }}>
          <button
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            style={{ background: '#F5A623', border: 'none', borderRadius: 6, padding: '11px 32px', color: '#0A0A0A', fontSize: 11, fontWeight: 600, letterSpacing: 2, textTransform: 'uppercase', cursor: uploading ? 'wait' : 'pointer', opacity: uploading ? 0.5 : 1, transition: 'background 0.2s' }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#C8861A'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = '#F5A623'}
          >
            {uploading ? 'Uploading...' : 'Choose Files'}
          </button>
          <input ref={fileRef} type="file" multiple accept="image/*" style={{ display: 'none' }} onChange={e => { const files = e.target.files; handleUpload(files).finally(() => { e.target.value = '' }) }} />
        </div>
      </div>

      {/* Section filter tabs */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        {['all', ...SECTIONS].map(s => (
          <button
            key={s}
            onClick={() => setSection(s)}
            style={{ fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', padding: '7px 14px', borderRadius: 6, border: 'none', cursor: 'pointer', transition: 'all 0.15s', background: section === s ? '#F5A623' : 'rgba(255,255,255,0.05)', color: section === s ? '#0A0A0A' : 'rgba(255,255,255,0.4)', fontWeight: section === s ? 600 : 400 }}
          >
            {s === 'all' ? 'All' : `${SECTION_GUIDE[s]?.icon || ''} ${s.replace(/_/g, ' ')}`}
          </button>
        ))}
      </div>

      {/* Image grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'rgba(255,255,255,0.3)' }}>Loading...</div>
      ) : images.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'rgba(255,255,255,0.2)', fontSize: 13 }}>
          No images yet. Upload some above.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(140px, 45%), 1fr))', gap: 10 }}>
          {images.map(img => (
            <div key={img.id} onClick={() => openEdit(img)} title="Click to edit label & details" style={{ position: 'relative', aspectRatio: '3/4', borderRadius: 8, overflow: 'hidden', background: '#1C1C1C', cursor: 'pointer' }}
              onMouseEnter={e => { const ov = e.currentTarget.querySelector('.img-overlay') as HTMLElement; if (ov) ov.style.opacity = '1' }}
              onMouseLeave={e => { const ov = e.currentTarget.querySelector('.img-overlay') as HTMLElement; if (ov) ov.style.opacity = '0' }}
            >
              <Image src={img.thumbnail_url || img.original_url} alt={img.couple_name || 'Photo'} fill style={{ objectFit: 'cover' }} />

              {/* Section badge */}
              <div style={{ position: 'absolute', bottom: 6, left: 6, background: 'rgba(0,0,0,0.7)', borderRadius: 4, padding: '2px 6px', fontSize: 9, color: '#F5A623', letterSpacing: 2, textTransform: 'uppercase' }}>
                {SECTION_GUIDE[img.section]?.icon} {img.section.replace(/_/g,' ')}
              </div>

              {/* Hidden badge */}
              {!img.active && (
                <div style={{ position: 'absolute', top: 6, left: 6, background: 'rgba(231,76,60,0.8)', borderRadius: 4, padding: '2px 6px', fontSize: 9, color: '#fff' }}>Hidden</div>
              )}

              {/* Hover overlay */}
              <div className="img-overlay" style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.65)', opacity: 0, transition: 'opacity 0.2s', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                  <button
                    onClick={e => { e.stopPropagation(); openEdit(img) }}
                    style={{ fontSize: 10, padding: '4px 8px', borderRadius: 4, border: 'none', cursor: 'pointer', background: 'rgba(245,166,35,0.25)', color: '#F5A623' }}
                  >✎ Edit</button>
                  <button
                    onClick={e => { e.stopPropagation(); toggleActive(img) }}
                    style={{ fontSize: 10, padding: '4px 8px', borderRadius: 4, border: 'none', cursor: 'pointer', background: img.active ? 'rgba(76,175,80,0.25)' : 'rgba(231,76,60,0.25)', color: img.active ? '#4CAF50' : '#e74c3c' }}
                  >
                    {img.active ? 'Shown' : 'Hidden'}
                  </button>
                  <button
                    onClick={e => { e.stopPropagation(); deleteImage(img.id) }}
                    style={{ fontSize: 10, padding: '4px 8px', borderRadius: 4, border: 'none', cursor: 'pointer', background: 'rgba(231,76,60,0.3)', color: '#e74c3c' }}
                  >✕</button>
                </div>
                <div>
                  {img.caption     && <div style={{ fontSize: 12, color: '#F5A623', fontStyle: 'italic' }}>{img.caption}</div>}
                  {img.couple_name &&<div style={{ fontSize: 12, color: '#FAF8F4', fontWeight: 500 }}>{img.couple_name}</div>}
                  {img.location    && <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)' }}>{img.location}</div>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── EDIT DETAILS MODAL ── */}
      {editing && (
        <div onClick={() => !savingEdit && setEditing(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#141414', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, width: '100%', maxWidth: 520, maxHeight: '90vh', overflowY: 'auto', animation: 'fadeIn 0.2s ease' }}>
            <div style={{ display: 'flex', gap: 16, padding: 20, borderBottom: '1px solid rgba(255,255,255,0.06)', alignItems: 'center' }}>
              <div style={{ position: 'relative', width: 72, height: 96, borderRadius: 6, overflow: 'hidden', flexShrink: 0, background: '#1C1C1C' }}>
                <Image src={editing.thumbnail_url || editing.original_url} alt="" fill style={{ objectFit: 'cover' }} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 16, color: '#FAF8F4', fontWeight: 500 }}>Edit image details</div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', marginTop: 4 }}>These texts appear on the website over this photo.</div>
              </div>
            </div>

            <div style={{ padding: 20, display: 'grid', gap: 16 }}>
              <div>
                <label style={labelStyle}>Label on photo</label>
                <input autoFocus value={editForm.caption} onChange={e => setEditForm(f => ({ ...f, caption: e.target.value }))}
                  placeholder="e.g. Sacred Vows" maxLength={60} style={fieldStyle} />
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.28)', marginTop: 5 }}>Shown at the bottom of the photo (hero &amp; gallery). Leave empty to show nothing.</div>
              </div>
              <div>
                <label style={labelStyle}>Couple name</label>
                <input value={editForm.couple_name} onChange={e => setEditForm(f => ({ ...f, couple_name: e.target.value }))}
                  placeholder="e.g. Ravi & Sneha" maxLength={60} style={fieldStyle} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
                <div>
                  <label style={labelStyle}>Location</label>
                  <input value={editForm.location} onChange={e => setEditForm(f => ({ ...f, location: e.target.value }))}
                    placeholder="e.g. Hyderabad" maxLength={60} style={fieldStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Tag (gallery strip)</label>
                  <input value={editForm.tag} onChange={e => setEditForm(f => ({ ...f, tag: e.target.value }))}
                    placeholder="e.g. Ceremony" maxLength={30} style={fieldStyle} />
                </div>
              </div>
              <div>
                <label style={labelStyle}>Section</label>
                <select value={editForm.section} onChange={e => setEditForm(f => ({ ...f, section: e.target.value }))} style={{ ...fieldStyle, cursor: 'pointer' }}>
                  {SECTIONS.map(s => <option key={s} value={s}>{SECTION_GUIDE[s].icon} {s.replace(/_/g, ' ')}</option>)}
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, padding: '14px 20px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <button onClick={() => setEditing(null)} disabled={savingEdit}
                style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 6, padding: '9px 18px', color: 'rgba(255,255,255,0.6)', fontSize: 12, cursor: 'pointer' }}>
                Cancel
              </button>
              <button onClick={saveEdit} disabled={savingEdit}
                style={{ background: '#F5A623', border: 'none', borderRadius: 6, padding: '9px 22px', color: '#0A0A0A', fontSize: 12, fontWeight: 600, letterSpacing: 1, cursor: savingEdit ? 'wait' : 'pointer', opacity: savingEdit ? 0.6 : 1 }}>
                {savingEdit ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`@keyframes fadeIn { from { opacity:0; transform:translateY(-6px); } to { opacity:1; transform:translateY(0); } }`}</style>
    </div>
  )
}
