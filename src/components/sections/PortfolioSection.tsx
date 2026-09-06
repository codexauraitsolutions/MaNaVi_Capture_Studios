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
          <div
            key={i}
            className="portfolio-item"
            style={{
              flexShrink:0,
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
              <img src={item.src} alt={item.couple} loading="lazy" style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
            </div>
            <div className="p-overlay" style={{ position:'absolute', inset:0, background:'linear-gradient(to top, rgba(10,10,10,0.88) 0%, transparent 55%)', display:'flex', flexDirection:'column', justifyContent:'flex-end', padding:'clamp(14px,4vw,20px)' }}>
              <div className="font-cormorant italic text-cream" style={{ fontSize:'clamp(16px,4.4vw,18px)' }}>{item.couple}</div>
              <div style={{ fontSize:10, letterSpacing:3, color:'#F5A623', marginTop:6 }}>{item.date}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
