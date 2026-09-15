'use client'
import { SiteImage } from '@/types'

const FALLBACKS = [
  { src:'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?q=80&w=800', tag:'Pre-Wedding', label:'Golden Hour'      },
  { src:'https://images.unsplash.com/photo-1591604466107-ec97de577aff?q=80&w=800', tag:'Ceremony',    label:'Sacred Vows'     },
  { src:'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?q=80&w=800', tag:'Details',     label:'Floral Elegance' },
  { src:'https://images.unsplash.com/photo-1583939003579-730e3918a45a?q=80&w=800', tag:'Reception',   label:'First Dance'     },
  { src:'https://images.unsplash.com/photo-1550005809-91ad75fb315f?q=80&w=800',    tag:'Portraits',   label:'Forever Yours'   },
]

export default function GalleryStrip({ images }: { images: SiteImage[] }) {
  const items = images.length > 0
    // Tag + label are typed in Admin → Images → Edit; empty values are simply not shown
    ? images.map(img => ({ src: img.thumbnail_url || img.original_url, tag: img.tags?.[0] || '', label: img.caption || img.couple_name || '' }))
    : FALLBACKS

  // Hover-to-expand on desktop; a snap-scrolling rail on phones, where five
  // equal columns would each be ~70px wide. Both live in globals.css so the
  // behaviour switches on the media query rather than on JS mouse events.
  return (
    <div className="gallery-strip no-scrollbar">
      {items.map((item, i) => (
        <div key={i} className="gallery-item">
          <img src={item.src} alt={item.label || 'Wedding photography'} loading="lazy" />
          {item.tag && (
            <div style={{ position:'absolute', top:12, left:12, background:'rgba(10,10,10,0.7)', color:'#F5A623', fontSize:9, letterSpacing:3, textTransform:'uppercase', padding:'4px 10px', maxWidth:'calc(100% - 24px)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
              {item.tag}
            </div>
          )}
          {item.label && (
            <div style={{ position:'absolute', bottom:0, left:0, right:0, background:'linear-gradient(to top, rgba(10,10,10,0.85), transparent)', padding:'20px 18px 18px' }}>
              <div className="font-cormorant italic text-cream" style={{ fontSize:'clamp(14px,3.8vw,16px)' }}>{item.label}</div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
