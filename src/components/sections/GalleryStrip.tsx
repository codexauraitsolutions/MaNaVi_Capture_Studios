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
    ? images.map(img => ({ src: img.thumbnail_url || img.original_url, tag: img.tags?.[0] || img.section, label: img.caption || img.couple_name || 'Wedding' }))
    : FALLBACKS

  return (
    <div style={{ display:'flex', height:440, gap:2, overflow:'hidden' }}>
      {items.map((item, i) => (
        <div key={i} style={{ flex:1, position:'relative', overflow:'hidden', transition:'flex 0.7s cubic-bezier(0.16,1,0.3,1)' }}
          onMouseEnter={e=>(e.currentTarget.style.flex='2.5')}
          onMouseLeave={e=>(e.currentTarget.style.flex='1')}>
          <img src={item.src} alt={item.label} style={{ width:'100%', height:'100%', objectFit:'cover', filter:'brightness(0.65) saturate(0.45)', transition:'filter 0.6s' }}
            onMouseEnter={e=>(e.currentTarget.style.filter='brightness(0.85) saturate(0.9)')}
            onMouseLeave={e=>(e.currentTarget.style.filter='brightness(0.65) saturate(0.45)')}/>
          <div style={{ position:'absolute', top:12, left:12, background:'rgba(10,10,10,0.7)', color:'#F5A623', fontSize:9, letterSpacing:3, textTransform:'uppercase', padding:'4px 10px' }}>
            {item.tag}
          </div>
          <div style={{ position:'absolute', bottom:0, left:0, right:0, background:'linear-gradient(to top, rgba(10,10,10,0.8), transparent)', padding:'20px 18px 18px' }}>
            <div className="font-cormorant italic text-cream" style={{ fontSize:16 }}>{item.label}</div>
          </div>
        </div>
      ))}
    </div>
  )
}
