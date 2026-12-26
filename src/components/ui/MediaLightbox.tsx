'use client'
import { useEffect } from 'react'
import { isClip, isYouTube, youTubeId } from '@/lib/media'

export interface LightboxItem { full: string; format?: string; couple: string; date: string }

const navStyle: React.CSSProperties = {
  position:'absolute', top:'50%', transform:'translateY(-50%)', width:44, height:44, borderRadius:'50%',
  background:'rgba(10,10,10,0.7)', border:'1px solid rgba(245,166,35,0.35)', color:'#F5A623', fontSize:18, zIndex:2,
}

/** Full-screen viewer for portfolio photos, clips and YouTube films */
export default function MediaLightbox({ items, index, onChange, onClose }: {
  items: LightboxItem[]; index: number; onChange: (i: number) => void; onClose: () => void
}) {
  const item = items[index]
  const many = items.length > 1

  useEffect(() => {
    const step = (n: number) => onChange((index + n + items.length) % items.length)
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (many && e.key === 'ArrowRight') step(1)
      else if (many && e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', key)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', key); document.body.style.overflow = '' }
  }, [index, items.length, many, onChange, onClose])

  const ytId = isYouTube(item.format) ? youTubeId(item.full) : null
  const box: React.CSSProperties = { maxWidth:'100%', maxHeight:'78svh', display:'block', borderRadius:2 }

  return (
    <div role="dialog" aria-modal="true" aria-label={item.couple || 'Portfolio'}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      style={{ position:'fixed', inset:0, zIndex:300, background:'rgba(10,10,10,0.95)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'64px clamp(12px,5vw,72px) 32px' }}>
      <button autoFocus onClick={onClose} aria-label="Close" style={{ position:'absolute', top:14, right:16, width:44, height:44, background:'none', border:'none', color:'#FAF8F4', fontSize:22, zIndex:2 }}>✕</button>
      {many && <button aria-label="Previous" onClick={() => onChange((index - 1 + items.length) % items.length)} style={{ ...navStyle, left:12 }}>‹</button>}
      {many && <button aria-label="Next" onClick={() => onChange((index + 1) % items.length)} style={{ ...navStyle, right:12 }}>›</button>}

      {ytId ? (
        <iframe key={ytId} src={`https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0`} title={item.couple || 'Film'} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen
          style={{ width:'min(100%, 1100px)', aspectRatio:'16/9', maxHeight:'78svh', border:0 }}/>
      ) : isClip(item.format) ? (
        <video key={item.full} src={item.full} controls autoPlay playsInline style={box}/>
      ) : (
        <img key={item.full} src={item.full} alt={item.couple || 'Portfolio photo'} style={{ ...box, objectFit:'contain' }}/>
      )}

      {(item.couple || item.date) && (
        <div className="text-center" style={{ marginTop:18 }}>
          <div className="font-cormorant italic text-cream" style={{ fontSize:20 }}>{item.couple}</div>
          <div style={{ fontSize:10, letterSpacing:3, color:'#F5A623', marginTop:6 }}>{item.date}</div>
        </div>
      )}
    </div>
  )
}
