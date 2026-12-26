'use client'
import { useCallback, useEffect, useState } from 'react'
import { SiteImage } from '@/types'
import { SERVICES, WEDDING_EVENTS, serviceOf, weddingEventOf } from '@/lib/services'
import { isVideo } from '@/lib/media'
import MediaLightbox from '@/components/ui/MediaLightbox'

const FALLBACKS = [
  { src:'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=800', couple:'Priya & Arjun',   date:'Hyderabad · Jan 2024' },
  { src:'https://images.unsplash.com/photo-1532712938310-34cb3982ef74?q=80&w=800', couple:'Sneha & Vikram',  date:'Goa · Feb 2024'       },
  { src:'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?q=80&w=800', couple:'Ananya & Rohan',  date:'Jaipur · Dec 2023'    },
  { src:'https://images.unsplash.com/photo-1583939003579-730e3918a45a?q=80&w=800', couple:'Meera & Suresh',  date:'Kerala · Mar 2024'    },
  { src:'https://images.unsplash.com/photo-1591604466107-ec97de577aff?q=80&w=800', couple:'Deepa & Karthik', date:'Chennai · Apr 2024'   },
]

const tabStyle = (on: boolean): React.CSSProperties => ({
  flexShrink:0, whiteSpace:'nowrap', fontSize:10, letterSpacing:3, textTransform:'uppercase', padding:'10px 18px',
  background: on ? '#F5A623' : 'transparent', color: on ? '#0A0A0A' : 'rgba(250,248,244,0.6)',
  border:`1px solid ${on ? '#F5A623' : 'rgba(255,255,255,0.12)'}`, transition:'color 0.2s, background 0.2s',
})
const chipStyle = (on: boolean): React.CSSProperties => ({
  flexShrink:0, whiteSpace:'nowrap', fontSize:12, padding:'6px 2px', background:'none', border:'none',
  borderBottom:`1px solid ${on ? '#F5A623' : 'transparent'}`, color: on ? '#F5A623' : 'rgba(250,248,244,0.45)',
})

export default function PortfolioSection({ images }: { images: SiteImage[] }) {
  const [service, setService] = useState('all')
  const [event, setEvent]     = useState('')
  const [open, setOpen]       = useState<number | null>(null)
  const close = useCallback(() => setOpen(null), [])

  // "View Work" on a service card opens that service here
  useEffect(() => {
    const show = (e: Event) => { setService((e as CustomEvent<string>).detail); setEvent('') }
    window.addEventListener('portfolio:show', show)
    return () => window.removeEventListener('portfolio:show', show)
  }, [])

  // Only offer filters that have something in them
  const services = SERVICES.filter(s => images.some(img => serviceOf(img) === s.slug))
  const inService = images.filter(img => service === 'all' || serviceOf(img) === service)
  const events = service === 'weddings' || services.length === 1
    ? WEDDING_EVENTS.filter(ev => inService.some(img => weddingEventOf(img) === ev))
    : []
  const shown = inService.filter(img => !event || weddingEventOf(img) === event)

  const items = images.length > 0
    ? shown.map(img => ({
        full:   img.original_url,
        format: img.format,
        event:  weddingEventOf(img),
        src:    img.thumbnail_url || img.original_url,
        couple: img.couple_name || img.title || '',
        alt:    [img.couple_name || img.title, weddingEventOf(img) || SERVICES.find(s => s.slug === serviceOf(img))?.label, img.location].filter(Boolean).join(', '),
        date:   [img.location, img.event_date].filter(Boolean).join(' · '),
      }))
    : FALLBACKS.map(f => ({ ...f, alt: f.couple, full: f.src, format: 'jpg', event: '' }))

  return (
    <section
      id="portfolio"
      className="overflow-hidden"
      style={{ paddingTop:'clamp(64px,9vw,112px)', paddingBottom:'clamp(64px,9vw,112px)', paddingLeft:'var(--page-x)' }}
    >
      {/* Header stacks on phones — side-by-side would squeeze the heading to two words a line */}
      <div
        className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-6 mb-10 md:mb-14 reveal"
        style={{ paddingRight:'var(--page-x)' }}
      >
        <div>
          <div className="flex items-center gap-3 mb-3" style={{ fontSize:'clamp(9px,2.4vw,10px)', letterSpacing:'clamp(3px,1.2vw,6px)', textTransform:'uppercase', color:'#F5A623' }}>
            <span style={{ width:28, height:1, background:'#F5A623', display:'block', flexShrink:0 }}/>Our Work
          </div>
          <h2 className="font-cormorant font-light text-cream" style={{ fontSize:'clamp(32px,8vw,64px)', lineHeight:1.08 }}>
            Love <em className="italic text-gold">Stories</em><br/>We&apos;ve Told
          </h2>
        </div>
        <a href="#contact" className="self-start sm:self-auto flex-shrink-0" style={{ fontSize:10, letterSpacing:3, textTransform:'uppercase', color:'#F5A623', textDecoration:'none', borderBottom:'1px solid #F5A623', paddingBottom:4 }}>
          Book Yours →
        </a>
      </div>

      {services.length > 1 && (
        <div className="no-scrollbar" role="group" aria-label="Filter by service" style={{ display:'flex', gap:8, overflowX:'auto', paddingRight:'var(--page-x)', marginBottom:events.length ? 16 : 32 }}>
          {[{ slug:'all', label:'All' }, ...services].map(s => (
            <button key={s.slug} type="button" aria-pressed={service === s.slug} onClick={() => { setService(s.slug); setEvent('') }} style={tabStyle(service === s.slug)}>{s.label}</button>
          ))}
        </div>
      )}
      {events.length > 0 && (
        <div className="no-scrollbar" role="group" aria-label="Filter by wedding event" style={{ display:'flex', gap:24, overflowX:'auto', paddingRight:'var(--page-x)', marginBottom:32 }}>
          {['', ...events].map(ev => (
            <button key={ev} type="button" aria-pressed={event === ev} onClick={() => setEvent(ev)} style={chipStyle(event === ev)}>{ev || 'All events'}</button>
          ))}
        </div>
      )}

      {/* Horizontal scroll rail — snaps on touch so a card always lands centred */}
      <div
        className="no-scrollbar"
        style={{
          display:'flex', gap:'clamp(12px,3vw,20px)',
          overflowX:'auto', overflowY:'hidden',
          paddingBottom:16, paddingRight:'var(--page-x)',
          scrollSnapType:'x mandatory',
          scrollPaddingLeft:'var(--page-x)',
          WebkitOverflowScrolling:'touch',
        }}
      >
        {items.map((item, i) => (
          <button
            type="button"
            key={item.full}
            onClick={() => setOpen(i)}
            aria-label={`${isVideo(item.format) ? 'Play' : 'View'} ${item.couple || item.event || 'portfolio item'}`}
            className="portfolio-item"
            style={{
              flexShrink:0, padding:0, border:'none', background:'none', textAlign:'left', display:'block', alignSelf:'flex-start',
              width:'clamp(200px, 62vw, 260px)',
              position:'relative', overflow:'hidden', borderRadius:2,
              scrollSnapAlign:'start',
              // The stagger reads as an intentional layout on a wide screen and
              // as a misalignment on a narrow one — drop it below 640px.
              marginTop: i % 2 === 1 ? 'clamp(0px, calc(12vw - 76px), 56px)' : 0,
            }}
          >
            {/* Top border line */}
            <div className="top-line" style={{ position:'absolute', top:0, left:0, right:0, height:2, background:'linear-gradient(90deg, #F5A623, #1A5FA8)', zIndex:2 }}/>
            <div style={{ aspectRatio:'3/4', overflow:'hidden' }}>
              <img src={item.src} alt={item.alt} loading="lazy" style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
            </div>
            {item.event && (
              <div style={{ position:'absolute', top:12, left:12, zIndex:2, background:'rgba(10,10,10,0.7)', color:'#F5A623', fontSize:9, letterSpacing:3, textTransform:'uppercase', padding:'4px 10px', maxWidth:'calc(100% - 24px)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{item.event}</div>
            )}
            {isVideo(item.format) && (
              <div aria-hidden="true" className="flex items-center justify-center" style={{ position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%)', zIndex:2, width:54, height:54, borderRadius:'50%', background:'rgba(10,10,10,0.6)', border:'1px solid rgba(245,166,35,0.6)', color:'#F5A623' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              </div>
            )}
            <div className="p-overlay" style={{ position:'absolute', inset:0, background:'linear-gradient(to top, rgba(10,10,10,0.88) 0%, transparent 55%)', display:'flex', flexDirection:'column', justifyContent:'flex-end', padding:'clamp(14px,4vw,20px)' }}>
              <div className="font-cormorant italic text-cream" style={{ fontSize:'clamp(16px,4.4vw,18px)' }}>{item.couple}</div>
              <div style={{ fontSize:10, letterSpacing:3, color:'#F5A623', marginTop:6 }}>{item.date}</div>
            </div>
          </button>
        ))}
      </div>

      {open !== null && items[open] && <MediaLightbox items={items} index={open} onChange={setOpen} onClose={close}/>}
    </section>
  )
}
