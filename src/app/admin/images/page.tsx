'use client'
import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabase'
import { SERVICES, WEDDING_EVENTS, portfolioTags, serviceOf, weddingEventOf } from '@/lib/services'
import { isVideo } from '@/lib/media'
import CoupleSelect, { ScheduleEvent } from '@/components/admin/CoupleSelect'

async function authHeaders() {
  const { data: { session } } = await supabase.auth.getSession()
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${session?.access_token ?? ''}`,
  }
}

const MAX_ORIGINAL_BYTES = 50 * 1024 * 1024
const LARGE_MAX_EDGE     = 2560   // web-optimized version shown on the site
const LARGE_MAX_BYTES    = 9.5 * 1024 * 1024
const THUMB_MAX_EDGE     = 900    // grid + admin thumbnails

const MAX_VIDEO_BYTES    = 500 * 1024 * 1024
const PHOTO_TYPES = ['image/jpeg','image/jpg','image/png','image/webp']
const CLIP_TYPES  = ['video/mp4','video/webm']

interface Variant { name: 'original' | 'large' | 'thumb' | 'video'; blob: Blob; contentType: string }

/** Resize a decoded image (or video frame) to fit within maxEdge and encode it */
async function encode(source: ImageBitmap | HTMLVideoElement, maxEdge: number, type: string, quality: number) {
  const width  = source instanceof HTMLVideoElement ? source.videoWidth  : source.width
  const height = source instanceof HTMLVideoElement ? source.videoHeight : source.height
  const scale  = Math.min(1, maxEdge / Math.max(width, height))
  const canvas = document.createElement('canvas')
  canvas.width  = Math.round(width  * scale)
  canvas.height = Math.round(height * scale)
  const ctx = canvas.getContext('2d')!
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height)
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

/** Clip + a cover picture taken from one second in. Fails if browsers can't play the file. */
async function prepareClip(file: File) {
  const url   = URL.createObjectURL(file)
  const video = document.createElement('video')
  const wait  = (event: string) => new Promise<void>((res, rej) => {
    const timer = setTimeout(() => rej(new Error('could not read this video')), 20000)
    video.addEventListener(event, () => { clearTimeout(timer); res() }, { once: true })
    video.addEventListener('error', () => { clearTimeout(timer); rej(new Error('browsers cannot play this video — export it as MP4 (H.264)')) }, { once: true })
  })
  try {
    video.muted = true
    video.playsInline = true
    video.preload = 'auto'
    const loaded = wait('loadeddata')
    video.src = url
    await loaded
    if (!video.videoWidth) throw new Error('browsers cannot play this video — export it as MP4 (H.264)')
    const seeked = wait('seeked')
    video.currentTime = Math.min(1, (video.duration || 0) / 2)
    await seeked
    const thumb = await encode(video, THUMB_MAX_EDGE, 'image/webp', 0.82)
    const variants: Variant[] = [
      { name: 'video', blob: file,  contentType: file.type },
      { name: 'thumb', blob: thumb, contentType: 'image/webp' },
    ]
    return { variants, width: video.videoWidth, height: video.videoHeight }
  } finally {
    video.removeAttribute('src')
    video.load()
    URL.revokeObjectURL(url)
  }
}

/** PUT to storage with upload progress (fetch can't report it) */
function putFile(url: string, headers: Record<string, string>, body: Blob, onProgress: (pct: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('PUT', url)
    Object.entries(headers).forEach(([k, v]) => xhr.setRequestHeader(k, v))
    xhr.upload.onprogress = e => { if (e.lengthComputable) onProgress(Math.round(e.loaded / e.total * 100)) }
    xhr.onload  = () => xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`storage rejected the file (HTTP ${xhr.status})`))
    xhr.onerror = () => reject(new Error('storage blocked the upload — check the internet connection or S3 bucket CORS settings'))
    xhr.send(body)
  })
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
  section: string; active: boolean; created_at: string; file_size: number; format: string
}

interface EditForm { caption: string; couple_name: string; location: string; tag: string; section: string; service: string; event: string }

const fieldStyle: React.CSSProperties = {
  width: '100%', background: 'var(--a-surface)', border: '1px solid var(--a-border)', borderRadius: 6,
  padding: '10px 12px', fontSize: 15, color: 'var(--a-text-2)', outline: 'none',
}
const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: 13, letterSpacing: 0.5, textTransform: 'uppercase', color: 'var(--a-muted)', marginBottom: 6,
}

export default function ImagesPage() {
  const [images, setImages]             = useState<SiteImage[]>([])
  const [section, setSection]           = useState('all')
  const [loading, setLoading]           = useState(true)
  const [uploading, setUploading]       = useState(false)
  const [uploadSection, setUploadSection] = useState<typeof SECTIONS[number]>('portfolio')
  const [coupleName, setCoupleName]     = useState('')
  const [location, setLocation]         = useState('')
  const [events, setEvents]             = useState<ScheduleEvent[]>([])
  const [caption, setCaption]           = useState('')
  const [service, setService]           = useState('weddings')
  const [event, setEvent]               = useState('')
  const [youTube, setYouTube]           = useState('')
  const [serviceFilter, setServiceFilter] = useState('all')
  const [editing, setEditing]           = useState<SiteImage | null>(null)
  const [editForm, setEditForm]         = useState<EditForm>({ caption: '', couple_name: '', location: '', tag: '', section: 'portfolio', service: 'weddings', event: '' })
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

  // Couple names for the dropdowns come from the Schedule
  useEffect(() => {
    (async () => {
      const res = await fetch('/api/bookings', { headers: await authHeaders(), cache: 'no-store' })
      const d = await res.json()
      if (d.success) setEvents(d.data)
      else toast.error('Could not load names from Schedule')
    })().catch(() => toast.error('Could not load names from Schedule'))
  }, [])
  const placeOf = (e?: ScheduleEvent) => e?.city || e?.location || e?.venue || ''

  const handleUpload = async (files: FileList | null) => {
    if (!files?.length) return
    setUploading(true)
    const valid = Array.from(files).filter(f =>
      (PHOTO_TYPES.includes(f.type) && f.size <= MAX_ORIGINAL_BYTES) ||
      (uploadSection === 'portfolio' && CLIP_TYPES.includes(f.type) && f.size <= MAX_VIDEO_BYTES)
    )
    if (valid.length < files.length) toast.error(`${files.length - valid.length} file(s) skipped (photos: JPEG/PNG/WebP up to 50MB${uploadSection === 'portfolio' ? ' · clips: MP4/WebM up to 500MB' : ' · clips go in the portfolio section'})`)
    if (!valid.length) { setUploading(false); return }

    const t = toast.loading(`Preparing ${valid.length} file(s)...`)
    const items: { prefix: string; filename: string; width: number; height: number; largeType?: string; originalType?: string; videoType?: string }[] = []
    const errors: string[] = []

    try {
      // Files go straight from the browser to S3 via presigned URLs
      // (Vercel rejects request bodies over 4.5MB, so files can't pass through our API)
      for (let i = 0; i < valid.length; i++) {
        const file = valid[i]
        try {
          toast.loading(`Optimizing ${i + 1} of ${valid.length}...`, { id: t })
          const { variants, width, height } = CLIP_TYPES.includes(file.type) ? await prepareClip(file) : await prepareVariants(file)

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
            await putFile(target.url, target.headers, v.blob, pct => {
              if (v.name === 'video') toast.loading(`Uploading ${i + 1} of ${valid.length}... ${pct}%`, { id: t })
            })
          }))

          items.push({
            prefix:       presign.prefix,
            filename:     file.name,
            width, height,
            ...(variants[0].name === 'video'
              ? { videoType: variants[0].contentType }
              : { originalType: variants[0].contentType, largeType: variants[1].contentType }),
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
          tags: uploadSection === 'portfolio' ? portfolioTags(service, event).join(',') : '',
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

  const addYouTube = async () => {
    if (!youTube.trim()) return
    setUploading(true)
    try {
      const res  = await fetch('/api/upload', {
        method: 'POST', headers: await authHeaders(),
        body: JSON.stringify({ action: 'link', section: 'portfolio', url: youTube, couple_name: coupleName, caption, location, tags: portfolioTags(service, event).join(',') }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      toast.success(data.message)
      setYouTube('')
      fetchImages()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not add the video')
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
      tag:         img.section === 'portfolio' ? '' : img.tags?.[0] || '',
      section:     img.section,
      service:     serviceOf(img),
      event:       weddingEventOf(img),
    })
  }

  const saveEdit = async () => {
    if (!editing) return
    setSavingEdit(true)
    const tags = editForm.section === 'portfolio'
      ? portfolioTags(editForm.service, editForm.event)
      : editing.section === 'portfolio'
        ? [editForm.tag.trim()].filter(Boolean)
        : [editForm.tag.trim(), ...(editing.tags ?? []).slice(1)].filter(Boolean)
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
  const visible = section === 'portfolio' && serviceFilter !== 'all'
    ? images.filter(img => serviceOf(img) === serviceFilter)
    : images

  return (
    <div style={{ padding: 'clamp(16px, 4vw, 32px)', cursor: 'default' }}>

      {/* Header */}
      <div className="admin-hero">
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 500, color: 'var(--a-text)', marginBottom: 4 }}>Images &amp; Clips</h1>
          <p style={{ fontSize: 15, color: 'var(--a-muted)' }}>{images.length} files uploaded</p>
        </div>
        {/* Size guide toggle */}
        <button
          onClick={() => setShowGuide(v => !v)}
          style={{ display: 'flex', alignItems: 'center', gap: 8, background: showGuide ? 'var(--a-gold-soft)' : 'var(--a-soft)', border: `1px solid ${showGuide ? 'var(--a-gold)' : 'var(--a-border)'}`, borderRadius: 8, padding: '8px 16px', color: showGuide ? 'var(--a-gold-text)' : 'var(--a-muted)', fontSize: 14, letterSpacing: 1, cursor: 'pointer', transition: 'all 0.2s' }}
        >
          <span>📐</span> Size Guide
        </button>
      </div>

      {/* ── SIZE GUIDE PANEL ── */}
      {showGuide && (
        <div style={{ marginBottom: 24, background: 'var(--a-gold-soft)', border: '1px solid var(--a-gold)', borderRadius: 12, padding: '20px 24px', animation: 'fadeIn 0.2s ease' }}>
          <div style={{ fontSize: 14, letterSpacing: 1, textTransform: 'uppercase', color: 'var(--a-gold-text)', marginBottom: 16 }}>
            📐 Recommended Image Sizes Per Section
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(200px, 100%), 1fr))', gap: 12 }}>
            {Object.entries(SECTION_GUIDE).map(([key, g]) => (
              <div
                key={key}
                onClick={() => setUploadSection(key as typeof SECTIONS[number])}
                style={{
                  background: uploadSection === key ? 'var(--a-gold-soft)' : 'var(--a-surface)',
                  border: `1px solid ${uploadSection === key ? 'var(--a-gold)' : 'var(--a-border)'}`,
                  borderRadius: 10, padding: '14px 16px', cursor: 'pointer', transition: 'all 0.15s',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <span style={{ fontSize: 20 }}>{g.icon}</span>
                  <span style={{ fontSize: 14, fontWeight: 500, color: uploadSection === key ? 'var(--a-gold-text)' : 'var(--a-text)', textTransform: 'capitalize', letterSpacing: 0.5 }}>
                    {key.replace('_', ' ')}
                  </span>
                </div>
                {/* Aspect ratio visual */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <div style={{
                    background: 'var(--a-gold-soft)',
                    border: '1px solid var(--a-gold)',
                    borderRadius: 3,
                    width:  g.orientation === 'Landscape' ? 36 : 24,
                    height: g.orientation === 'Landscape' ? 24 : 36,
                    flexShrink: 0,
                  }}/>
                  <div>
                    <div style={{ fontSize: 14, color: 'var(--a-gold-text)', fontWeight: 500 }}>{g.ratio}</div>
                    <div style={{ fontSize: 13, color: 'var(--a-muted)', letterSpacing: 1 }}>{g.orientation}</div>
                  </div>
                </div>
                <div style={{ fontSize: 14, color: 'var(--a-text-2)', marginBottom: 4, fontFamily: 'monospace' }}>
                  {g.recommended}
                </div>
                <div style={{ fontSize: 14, color: 'var(--a-muted)', lineHeight: 1.4 }}>
                  {g.tip}
                </div>
              </div>
            ))}
          </div>
          {/* General tips */}
          <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--a-border)', display: 'flex', flexWrap: 'wrap', gap: '6px 28px' }}>
            {[
              '✅ Any size works — a web-optimized copy and thumbnail are created automatically',
              '✅ JPG for photos, PNG only if transparency needed',
              '✅ Files over 10MB are auto-optimized before upload',
              '✅ Orientation matters more than exact pixel size',
            ].map(t => (
              <span key={t} style={{ fontSize: 14, color: 'var(--a-muted)' }}>{t}</span>
            ))}
          </div>
        </div>
      )}

      {/* Upload zone */}
      <div
        style={{ border: `2px dashed ${dragOver ? 'var(--a-gold)' : 'var(--a-border)'}`, background: dragOver ? 'var(--a-gold-soft)' : 'var(--a-surface)', borderRadius: 12, padding: '36px 24px', marginBottom: 24, textAlign: 'center', transition: 'all 0.2s' }}
        onDragOver={e => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={e => { e.preventDefault(); setDragOver(false); handleUpload(e.dataTransfer.files) }}
      >
        <div style={{ fontSize: 36, marginBottom: 10 }}>☁️</div>
        <p style={{ fontSize: 16, color: 'var(--a-text-2)', marginBottom: 4 }}>Drag & drop {uploadSection === 'portfolio' ? 'photos or clips' : 'images'} here</p>
        <p style={{ fontSize: 14, color: 'var(--a-muted)', marginBottom: 20 }}>JPEG, PNG, WebP · Large files auto-optimized{uploadSection === 'portfolio' ? ' · Clips: MP4 or WebM, up to 500MB' : ''}</p>

        {/* Upload options */}
        <div className="admin-toolbar" style={{ justifyContent: 'center', marginBottom: 20 }}>
          <div style={{ position: 'relative' }}>
            <select
              value={uploadSection}
              onChange={e => setUploadSection(e.target.value as typeof SECTIONS[number])}
              style={{ background: 'var(--a-surface)', border: '1px solid var(--a-border)', borderRadius: 6, padding: '9px 32px 9px 12px', fontSize: 15, color: 'var(--a-text-2)', outline: 'none', cursor: 'pointer', appearance: 'none' }}
            >
              {SECTIONS.map(s => (
                <option key={s} value={s} style={{ background: 'var(--a-surface)' }}>
                  {SECTION_GUIDE[s].icon} {s.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
            <span style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--a-muted)', pointerEvents: 'none', fontSize: 13 }}>▼</span>
          </div>
          {uploadSection === 'portfolio' && (
            <select aria-label="Service" value={service} onChange={e => setService(e.target.value)} style={{ ...fieldStyle, width: 220, maxWidth: '100%', cursor: 'pointer' }}>
              {SERVICES.map(s => <option key={s.slug} value={s.slug}>{s.icon} {s.label}</option>)}
            </select>
          )}
          {uploadSection === 'portfolio' && service === 'weddings' && (
            <select aria-label="Wedding event" value={event} onChange={e => setEvent(e.target.value)} style={{ ...fieldStyle, width: 240, maxWidth: '100%', cursor: 'pointer' }}>
              <option value="">Wedding event (optional)</option>
              {WEDDING_EVENTS.map(ev => <option key={ev} value={ev}>{ev}</option>)}
            </select>
          )}
          <CoupleSelect events={events} value={coupleName} style={{ ...fieldStyle, width: 290 }}
            onChange={(name, ev) => { setCoupleName(name); if (ev) setLocation(placeOf(ev)) }} />
          <input
            value={caption} onChange={e => setCaption(e.target.value)}
            placeholder="Label shown on photo (optional)"
            style={{ background: 'var(--a-surface)', border: '1px solid var(--a-border)', borderRadius: 6, padding: '9px 12px', fontSize: 15, color: 'var(--a-text-2)', outline: 'none', width: 260, maxWidth: '100%' }}
          />
          <input
            value={location} onChange={e => setLocation(e.target.value)}
            placeholder="Location (optional)"
            style={{ background: 'var(--a-surface)', border: '1px solid var(--a-border)', borderRadius: 6, padding: '9px 12px', fontSize: 15, color: 'var(--a-text-2)', outline: 'none', width: 180, maxWidth: '100%' }}
          />
        </div>

        {/* Inline size hint for selected section */}
        {guide && (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'var(--a-gold-soft)', border: '1px solid var(--a-gold)', borderRadius: 6, padding: '6px 14px', marginBottom: 18 }}>
            <span style={{ fontSize: 16 }}>{guide.icon}</span>
            <span style={{ fontSize: 14, color: 'var(--a-muted)' }}>
              <span style={{ color: 'var(--a-gold-text)', fontWeight: 500 }}>{guide.ratio} {guide.orientation}</span>
              {' · '}{guide.recommended}
              {' · '}{guide.tip}
            </span>
          </div>
        )}

        <div style={{ display: 'block' }}>
          <button
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            style={{ background: 'var(--a-primary)', border: 'none', borderRadius: 6, padding: '11px 32px', color: 'var(--a-on-primary)', fontSize: 14, fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase', cursor: uploading ? 'wait' : 'pointer', opacity: uploading ? 0.5 : 1, transition: 'background 0.2s' }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--a-primary-dark)'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'var(--a-primary)'}
          >
            {uploading ? 'Uploading...' : 'Choose Files'}
          </button>
          <input ref={fileRef} type="file" multiple accept={uploadSection === 'portfolio' ? 'image/*,video/mp4,video/webm' : 'image/*'} style={{ display: 'none' }} onChange={e => { const files = e.target.files; handleUpload(files).finally(() => { e.target.value = '' }) }} />
        </div>

        {uploadSection === 'portfolio' && (
          <div style={{ marginTop: 22, paddingTop: 20, borderTop: '1px solid var(--a-border)' }}>
            <p style={{ fontSize: 14, color: 'var(--a-muted)', marginBottom: 10 }}>Long film already on YouTube? Paste its link — it plays on your website.</p>
            <div className="admin-toolbar" style={{ justifyContent: 'center' }}>
              <input aria-label="YouTube link" value={youTube} onChange={e => setYouTube(e.target.value)} placeholder="https://youtu.be/..." style={{ ...fieldStyle, width: 320, maxWidth: '100%' }} />
              <button onClick={addYouTube} disabled={uploading || !youTube.trim()} style={{ background: 'var(--a-gold-soft)', border: '1px solid var(--a-gold)', borderRadius: 6, padding: '10px 18px', color: 'var(--a-gold-text)', fontSize: 14, opacity: uploading || !youTube.trim() ? 0.5 : 1 }}>Add YouTube video</button>
            </div>
          </div>
        )}
      </div>

      {/* Section filter tabs */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        {['all', ...SECTIONS].map(s => (
          <button
            key={s}
            onClick={() => setSection(s)}
            style={{ fontSize: 14, letterSpacing: 0.5, textTransform: 'uppercase', padding: '7px 14px', borderRadius: 6, border: 'none', cursor: 'pointer', transition: 'all 0.15s', background: section === s ? 'var(--a-primary)' : 'var(--a-soft)', color: section === s ? 'var(--a-on-primary)' : 'var(--a-muted)', fontWeight: section === s ? 600 : 400 }}
          >
            {s === 'all' ? 'All' : `${SECTION_GUIDE[s]?.icon || ''} ${s.replace(/_/g, ' ')}`}
          </button>
        ))}
      </div>

      {section === 'portfolio' && (
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 20 }}>
          {[{ slug: 'all', label: 'All services' }, ...SERVICES].map(s => (
            <button key={s.slug} onClick={() => setServiceFilter(s.slug)} style={{ background: 'none', border: 'none', padding: '4px 0', fontSize: 14, color: serviceFilter === s.slug ? 'var(--a-gold-text)' : 'var(--a-muted)', borderBottom: `1px solid ${serviceFilter === s.slug ? 'var(--a-gold)' : 'transparent'}` }}>
              {s.label}{s.slug !== 'all' && ` (${images.filter(img => serviceOf(img) === s.slug).length})`}
            </button>
          ))}
        </div>
      )}

      {/* Image grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--a-muted)' }}>Loading...</div>
      ) : visible.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--a-muted)', fontSize: 15 }}>
          Nothing here yet. Upload some above.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(140px, 45%), 1fr))', gap: 10 }}>
          {visible.map(img => (
            <div key={img.id} onClick={() => openEdit(img)} title="Click to edit label & details" style={{ position: 'relative', aspectRatio: '3/4', borderRadius: 8, overflow: 'hidden', background: 'var(--a-surface)', cursor: 'pointer' }}
              onMouseEnter={e => { const ov = e.currentTarget.querySelector('.img-overlay') as HTMLElement; if (ov) ov.style.opacity = '1' }}
              onMouseLeave={e => { const ov = e.currentTarget.querySelector('.img-overlay') as HTMLElement; if (ov) ov.style.opacity = '0' }}
            >
              <Image src={img.thumbnail_url || img.original_url} alt={img.couple_name || 'Photo'} fill style={{ objectFit: 'cover' }} />

              {/* Section badge */}
              <div style={{ position: 'absolute', bottom: 6, left: 6, background: 'rgba(3,49,63,0.88)', borderRadius: 4, padding: '2px 6px', fontSize: 11, color: '#DEAF6D', letterSpacing: 0.5, textTransform: 'uppercase' }}>
                {isVideo(img.format) && '▶ '}
                {img.section === 'portfolio'
                  ? weddingEventOf(img) || SERVICES.find(s => s.slug === serviceOf(img))?.label
                  : `${SECTION_GUIDE[img.section]?.icon ?? ''} ${img.section.replace(/_/g,' ')}`}
              </div>

              {/* Hidden badge */}
              {!img.active && (
                <div style={{ position: 'absolute', top: 6, left: 6, background: 'rgba(231,76,60,0.8)', borderRadius: 4, padding: '2px 6px', fontSize: 11, color: '#fff' }}>Hidden</div>
              )}

              {/* Hover overlay */}
              <div className="img-overlay" style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.65)', opacity: 0, transition: 'opacity 0.2s', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                  <button
                    onClick={e => { e.stopPropagation(); openEdit(img) }}
                    style={{ fontSize: 11, padding: '4px 8px', borderRadius: 4, border: 'none', cursor: 'pointer', background: 'rgba(245,166,35,0.25)', color: '#DEAF6D' }}
                  >✎ Edit</button>
                  <button
                    onClick={e => { e.stopPropagation(); toggleActive(img) }}
                    style={{ fontSize: 11, padding: '4px 8px', borderRadius: 4, border: 'none', cursor: 'pointer', background: img.active ? 'rgba(76,175,80,0.25)' : 'rgba(231,76,60,0.25)', color: img.active ? '#4CAF50' : '#e74c3c' }}
                  >
                    {img.active ? 'Shown' : 'Hidden'}
                  </button>
                  <button
                    onClick={e => { e.stopPropagation(); deleteImage(img.id) }}
                    style={{ fontSize: 11, padding: '4px 8px', borderRadius: 4, border: 'none', cursor: 'pointer', background: 'rgba(231,76,60,0.3)', color: '#e74c3c' }}
                  >✕</button>
                </div>
                <div>
                  {img.caption     && <div style={{ fontSize: 12, color: '#DEAF6D', fontStyle: 'italic' }}>{img.caption}</div>}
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
        <div onClick={() => !savingEdit && setEditing(null)} style={{ position: 'fixed', inset: 0, background: 'var(--a-overlay)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: 'var(--a-surface)', border: '1px solid var(--a-border)', borderRadius: 12, width: '100%', maxWidth: 520, maxHeight: '90vh', overflowY: 'auto', animation: 'fadeIn 0.2s ease' }}>
            <div style={{ display: 'flex', gap: 16, padding: 20, borderBottom: '1px solid var(--a-border)', alignItems: 'center' }}>
              <div style={{ position: 'relative', width: 72, height: 96, borderRadius: 6, overflow: 'hidden', flexShrink: 0, background: 'var(--a-surface)' }}>
                <Image src={editing.thumbnail_url || editing.original_url} alt="" fill style={{ objectFit: 'cover' }} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 18, color: 'var(--a-text)', fontWeight: 500 }}>Edit image details</div>
                <div style={{ fontSize: 14, color: 'var(--a-muted)', marginTop: 4 }}>These texts appear on the website over this photo.</div>
              </div>
            </div>

            <div style={{ padding: 20, display: 'grid', gap: 16 }}>
              <div>
                <label style={labelStyle}>Label on photo</label>
                <input autoFocus value={editForm.caption} onChange={e => setEditForm(f => ({ ...f, caption: e.target.value }))}
                  placeholder="e.g. Sacred Vows" maxLength={60} style={fieldStyle} />
                <div style={{ fontSize: 14, color: 'var(--a-muted)', marginTop: 5 }}>Shown at the bottom of the photo (hero &amp; gallery). Leave empty to show nothing.</div>
              </div>
              <div>
                <label style={labelStyle} htmlFor="edit-couple">Couple / client</label>
                <CoupleSelect key={editing.id} id="edit-couple" events={events} value={editForm.couple_name} style={fieldStyle}
                  onChange={(name, ev) => setEditForm(f => ({ ...f, couple_name: name, location: f.location || placeOf(ev) }))} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(180px, 100%), 1fr))', gap: 16 }}>
                <div>
                  <label style={labelStyle}>Location</label>
                  <input value={editForm.location} onChange={e => setEditForm(f => ({ ...f, location: e.target.value }))}
                    placeholder="e.g. Hyderabad" maxLength={60} style={fieldStyle} />
                </div>
                {editForm.section !== 'portfolio' && <div>
                  <label style={labelStyle}>Tag (gallery strip)</label>
                  <input value={editForm.tag} onChange={e => setEditForm(f => ({ ...f, tag: e.target.value }))}
                    placeholder="e.g. Ceremony" maxLength={30} style={fieldStyle} />
                </div>}
              </div>
              {editForm.section === 'portfolio' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(180px, 100%), 1fr))', gap: 16 }}>
                  <div>
                    <label style={labelStyle} htmlFor="edit-service">Service</label>
                    <select id="edit-service" value={editForm.service} onChange={e => setEditForm(f => ({ ...f, service: e.target.value }))} style={{ ...fieldStyle, cursor: 'pointer' }}>
                      {SERVICES.map(s => <option key={s.slug} value={s.slug}>{s.label}</option>)}
                    </select>
                  </div>
                  {editForm.service === 'weddings' && (
                    <div>
                      <label style={labelStyle} htmlFor="edit-event">Wedding event</label>
                      <select id="edit-event" value={editForm.event} onChange={e => setEditForm(f => ({ ...f, event: e.target.value }))} style={{ ...fieldStyle, cursor: 'pointer' }}>
                        <option value="">Not set</option>
                        {WEDDING_EVENTS.map(ev => <option key={ev} value={ev}>{ev}</option>)}
                      </select>
                    </div>
                  )}
                </div>
              )}
              <div>
                <label style={labelStyle}>Section</label>
                <select value={editForm.section} onChange={e => setEditForm(f => ({ ...f, section: e.target.value }))} style={{ ...fieldStyle, cursor: 'pointer' }}>
                  {SECTIONS.filter(s => s === 'portfolio' || !isVideo(editing.format)).map(s => <option key={s} value={s}>{SECTION_GUIDE[s].icon} {s.replace(/_/g, ' ')}</option>)}
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, padding: '14px 20px', borderTop: '1px solid var(--a-border)' }}>
              <button onClick={() => setEditing(null)} disabled={savingEdit}
                style={{ background: 'transparent', border: '1px solid var(--a-border)', borderRadius: 6, padding: '9px 18px', color: 'var(--a-text-2)', fontSize: 14, cursor: 'pointer' }}>
                Cancel
              </button>
              <button onClick={saveEdit} disabled={savingEdit}
                style={{ background: 'var(--a-primary)', border: 'none', borderRadius: 6, padding: '9px 22px', color: 'var(--a-on-primary)', fontSize: 14, fontWeight: 600, letterSpacing: 1, cursor: savingEdit ? 'wait' : 'pointer', opacity: savingEdit ? 0.6 : 1 }}>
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
