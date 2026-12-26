'use client'
import { Testimonial } from '@/types'

export default function TestimonialsSection({ testimonials }: { testimonials: Testimonial[] }) {
  return (
    <section
      id="testimonials"
      className="px-page relative overflow-hidden"
      style={{
        paddingTop:'clamp(72px,12vw,144px)', paddingBottom:'clamp(72px,12vw,144px)',
        background:'linear-gradient(135deg, #0D3D70 0%, #060c16 100%)',
      }}
    >
      {/* Big quote */}
      <div
        className="font-cormorant absolute pointer-events-none select-none"
        style={{ top:'clamp(-40px,-8vw,-20px)', left:20, fontSize:'clamp(180px,45vw,380px)', color:'rgba(245,166,35,0.04)', lineHeight:1 }}
      >
        &ldquo;
      </div>

      <div className="text-center mb-14 md:mb-20 reveal" style={{ position:'relative', zIndex:1 }}>
        <div className="flex items-center justify-center gap-3 mb-4" style={{ fontSize:'clamp(9px,2.4vw,10px)', letterSpacing:'clamp(3px,1.2vw,6px)', textTransform:'uppercase', color:'#F5A623' }}>
          <span style={{ width:28, height:1, background:'#F5A623', display:'block', flexShrink:0 }}/>Love Letters
        </div>
        <h2 className="font-cormorant font-light text-white" style={{ fontSize:'clamp(32px,8vw,64px)', lineHeight:1.08 }}>
          What Couples <em className="italic text-gold">Say</em>
        </h2>
      </div>

      <div className="card-grid" style={{ position:'relative', zIndex:1 }}>
        {testimonials.map((t, i) => (
          <div
            key={t.id}
            className="reveal testi-card"
            style={{
              transitionDelay:`${i*0.15}s`,
              padding:'clamp(28px,7vw,44px) clamp(22px,5.5vw,32px)',
              border:'1px solid rgba(245,166,35,0.13)',
              background:'rgba(10,10,10,0.4)',
              position:'relative',
            }}
          >
            {/* Top accent line */}
            <div style={{ position:'absolute', top:0, left:0, width:56, height:2, background:'#F5A623' }}/>

            {/* Avatar */}
            <div style={{ width:56, height:56, borderRadius:'50%', border:'2px solid #F5A623', overflow:'hidden', marginBottom:18, display:'flex', alignItems:'center', justifyContent:'center', background:'#1A5FA8', flexShrink:0 }}>
              {t.avatar_url
                ? <img src={t.avatar_url} alt={t.couple_name} style={{ width:'100%', height:'100%', objectFit:'cover', filter:'saturate(0.7)' }}/>
                : <span className="font-bebas text-gold" style={{ fontSize:18 }}>
                    {t.couple_name.split('&').map((n:string)=>n.trim()[0]).join('')}
                  </span>
              }
            </div>

            {/* Stars */}
            <div style={{ color:'#F5A623', letterSpacing:3, marginBottom:18, fontSize:14 }}>
              {'★'.repeat(t.rating)}{'☆'.repeat(5-t.rating)}
            </div>

            <p className="font-cormorant italic text-cream" style={{ fontSize:'clamp(16px,4.2vw,17px)', lineHeight:1.75, marginBottom:24, opacity:0.82, overflowWrap:'anywhere' }}>
              &ldquo;{t.message}&rdquo;
            </p>

            <div style={{ fontSize:12, fontWeight:500, letterSpacing:2, textTransform:'uppercase', color:'rgba(245,166,35,0.9)', overflowWrap:'anywhere' }}>{t.couple_name}</div>
            <div className="font-jost text-silver" style={{ fontSize:11, marginTop:4, fontWeight:300 }}>
              {[t.event_type, t.event_date, t.location].filter(Boolean).join(' · ')}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
