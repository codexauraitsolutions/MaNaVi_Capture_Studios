'use client'
import { SiteImage } from '@/types'

const FALLBACKS = [
  { src:'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=800', couple:'Priya & Arjun',   date:'Hyderabad · Jan 2024' },
  { src:'https://images.unsplash.com/photo-1532712938310-34cb3982ef74?q=80&w=800', couple:'Sneha & Vikram',  date:'Goa · Feb 2024'       },
  { src:'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?q=80&w=800', couple:'Ananya & Rohan',  date:'Jaipur · Dec 2023'    },
  { src:'https://images.unsplash.com/photo-1583939003579-730e3918a45a?q=80&w=800', couple:'Meera & Suresh',  date:'Kerala · Mar 2024'    },
  { src:'https://images.unsplash.com/photo-1591604466107-ec97de577aff?q=80&w=800', couple:'Deepa & Karthik', date:'Chennai · Apr 2024'   },
]

export default function PortfolioSection({ images }: { images: SiteImage[] }) {
  const items = images.length > 0
    ? images.map(img => ({
        src:    img.thumbnail_url || img.original_url,
        couple: img.couple_name || img.title || '',
        date:   [img.location, img.event_date].filter(Boolean).join(' · '),
      }))
    : FALLBACKS

  return (
    <section id="portfolio" className="py-28 overflow-hidden" style={{ paddingLeft:'5rem' }}>
      <div className="flex justify-between items-end mb-14 reveal" style={{ paddingRight:'5rem' }}>
        <div>
          <div className="flex items-center gap-3 mb-3" style={{ fontSize:10, letterSpacing:6, textTransform:'uppercase', color:'#F5A623' }}>
            <span style={{ width:28, height:1, background:'#F5A623', display:'block' }}/>Our Work
          </div>
          <h2 className="font-cormorant font-light text-cream" style={{ fontSize:'clamp(38px,4vw,64px)' }}>
            Love <em className="italic text-gold">Stories</em><br/>We've Told
          </h2>
        </div>
        <a href="#contact" style={{ fontSize:10, letterSpacing:3, textTransform:'uppercase', color:'#F5A623', textDecoration:'none', borderBottom:'1px solid #F5A623', paddingBottom:4 }}>
          Book Yours →
        </a>
      </div>

      {/* Horizontal scroll */}
      <div style={{ display:'flex', gap:20, overflowX:'auto', paddingBottom:16, paddingRight:'5rem', scrollbarWidth:'none' }}>
        {items.map((item, i) => (
          <div key={i} style={{ flexShrink:0, width:260, position:'relative', overflow:'hidden', borderRadius:2, marginTop: i%2===1 ? 56 : 0, cursor:'default' }}
            onMouseEnter={e=>{
              const img = e.currentTarget.querySelector('img') as HTMLImageElement
              if (img) { img.style.transform='scale(1.06)'; img.style.filter='brightness(0.9) saturate(0.85)' }
              const overlay = e.currentTarget.querySelector('.overlay') as HTMLElement
              if (overlay) overlay.style.opacity='1'
            }}
            onMouseLeave={e=>{
              const img = e.currentTarget.querySelector('img') as HTMLImageElement
              if (img) { img.style.transform='scale(1)'; img.style.filter='brightness(0.75) saturate(0.65)' }
              const overlay = e.currentTarget.querySelector('.overlay') as HTMLElement
              if (overlay) overlay.style.opacity='0'
            }}>
            {/* Top border line */}
            <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:'linear-gradient(90deg, #F5A623, #1A5FA8)', zIndex:2, transform:'scaleX(0)', transition:'transform 0.3s', transformOrigin:'left' }}
              className="top-line"/>
            <div style={{ aspectRatio:'3/4', overflow:'hidden' }}>
              <img src={item.src} alt={item.couple} style={{ width:'100%', height:'100%', objectFit:'cover', filter:'brightness(0.75) saturate(0.65)', transition:'transform 0.6s ease, filter 0.6s ease' }}/>
            </div>
            <div className="overlay" style={{ position:'absolute', inset:0, background:'linear-gradient(to top, rgba(10,10,10,0.85) 0%, transparent 50%)', opacity:0, transition:'opacity 0.3s', display:'flex', flexDirection:'column', justifyContent:'flex-end', padding:20 }}>
              <div className="font-cormorant italic text-cream" style={{ fontSize:18 }}>{item.couple}</div>
              <div style={{ fontSize:10, letterSpacing:3, color:'#F5A623', marginTop:6 }}>{item.date}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
