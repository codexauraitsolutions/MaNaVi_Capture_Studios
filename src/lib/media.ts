// src/lib/media.ts — tells photos, uploaded clips and YouTube videos apart (by images.format)

export const isClip    = (format?: string) => format === 'mp4' || format === 'webm'
export const isYouTube = (format?: string) => format === 'youtube'
export const isVideo   = (format?: string) => isClip(format) || isYouTube(format)

/** Video id from any normal YouTube link (watch, share, shorts, embed), or null */
export function youTubeId(link: string): string | null {
  let url: URL
  try { url = new URL(link.trim()) } catch { return null }
  const host = url.hostname.replace(/^(www|m)\./, '')
  let id: string | null = null
  if (host === 'youtu.be') id = url.pathname.slice(1)
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    id = url.pathname === '/watch' ? url.searchParams.get('v') : url.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1] ?? null
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null
}
